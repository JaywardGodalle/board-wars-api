# Board Wars API

Backend API for **Board Wars**, a multiplayer quiz strategy game with hidden teams and board movement.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Jayward Godalle (JaywardGodalle), BSCS 3-2
- Group and game concept: Team 11

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

Game concept: Players on hidden teams answer simultaneous questions. A correct answer grants one movement opportunity on a 15 x 15 board, moving to one of eight adjacent tiles. A player is finished when reaching the opposing edge, and the first team with all 15 players finished wins.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone [repository-url]
cd [folder-name]
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |

## Endpoints (Hub Contract v1.2)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |

## What "completed" means in my game

A player is finished when they reach the opposing edge of the 15 x 15 board. The game ends when the first team has all 15 players finished.

## Schema note

The PDF's logical tables are hosts, question_sets, questions, choices, sessions, session_players, and answers. Week 10 Design Change Notice 01 requires reconciling hosts with a users table that has a role and enforcing the one-seat rule during the migration step. Migrations and seed data are included in the repository.

## Tables

`users`, `question_sets`, `questions`, `choices`, `sessions`, `session_players`, and `answers`.

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:migrate:undo | Undoes the last migration |
| npm run db:seed | Loads the seed data |
| npm run db:seed:undo | Undoes all seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |

## Week 11 · Question sets

Hosts may list their own sets and create, read, update, or delete them at
`/api/v1/question-sets` and `/api/v1/question-sets/:id`. Administrators
can manage all sets. Create with `title` (3–80 characters) and a nonempty
`description`. A set referenced by a session cannot be deleted.

Import the collection in `postman/`, set its local URL and Hub key,
and run it after migrations and seeders in a disposable database.

## Week 11 · Sessions and joining

A host creates a session with `POST /api/v1/sessions` and a body containing
`question_set_id`. The server assigns its six-digit code. Anyone can read
`GET /api/v1/sessions/:code` and `GET /api/v1/sessions/:code/players`.
Only the session host or an administrator can transition a session to
`playing` or `ended` with `PATCH /api/v1/sessions/:code`. At least two
players are required to start.

An authenticated player joins with `POST /api/v1/sessions/:code/players` and a
`nickname` of 2–20 characters. A new seat returns 201. A rejoin returns 200
and preserves the seat, nickname, and score. A player seated in another
running game receives 409 when trying to join a different session.


## Week 12 · Accounts and roles

Set `JWT_SECRET` and `CORS_ORIGINS` in your local environment before starting the API.
Register with `POST /api/v1/auth/register` using `school_id` in `0000-0000` format,
`full_name`, `email`, and `password`. New registrations receive the PLAYER role.
Login accepts `school_id` and `password` at `POST /api/v1/auth/login`.

Send the returned token as `Authorization: Bearer <token>` on protected
requests. `GET /api/v1/auth/me` returns the current account. Administrators
can list accounts and change roles through `GET /api/v1/users` and
`PATCH /api/v1/users/:id/role`. Application roles are checked against the
current database record. Public Hub endpoints retain their existing contracts.

### Demo accounts

Run the seeders only on a local development or test database. The seeded
school IDs `20990001` (host), `20990002`, `20990003`, `20990004`, `20990006`
(players), `20990005` (second host), and `20990007` (admin) share the
local demo password `BoardWarsLocal12`. These accounts are fixtures.

## Week 13 · M2 question bank

Run `npm run db:migrate` before using the question bank. All endpoints below
are under `/api/v1`.

| Request | Behavior |
| --- | --- |
| `GET /question-sets?page=1&limit=10&q=math&sort=title&order=asc` | Returns `{ data, meta }` with page, limit, total and pages. The search matches title, description and subject. |
| `POST /question-sets` | Creates a set with title and description. Board Wars sets can include subject, grade_level and an array of questions. |
| `GET /question-sets/:id?include=questions` | Returns the set, questions and choices together to the owner. |
| `GET /question-sets/:id/questions` | Lists the owner's questions in server-assigned order. |
| `POST /question-sets/:id/questions` | Adds a question and choices in one transaction. |
| `PATCH /question-sets/:id/questions/:questionId` | Edits the question. Include correct_index when replacing choices. |
| `DELETE /question-sets/:id/questions/:questionId` | Removes the question and its choices. |
| `PUT /question-sets/:id/cover` | Accepts one PNG or JPEG up to 1 MiB in the multipart field `cover`. Returns the set with its server-generated cover URL. |

Question requests use `text`, `type` (`multiple_choice` or `true_false`),
`choices` (an ordered array of two to four strings, exactly two for true/false),
and the single zero-based integer `correct_index`. Optional `time_limit_sec`
accepts 5 through 60 and defaults to 20. Optional `points` defaults to 1.
The server assigns positions from the stored order. Correct answers appear
only in owner-only content responses. A session referencing the set freezes
the set fields, questions and cover, and subsequent writes return 409.

For a local rehearsal, run the Week 13 collection in order with the
seeded accounts, or run its login folder followed by **Question bank**. Start
Newman at the repository root so it resolves the cover paths, or select the
files under `postman/fixtures` in Postman's form-data editor.

## Week 13 · M3 Board Wars gameplay

Run `npm run db:migrate`, then run the Week 13 Postman collection against an
isolated database. Run the login folder before **Play a whole game** if you run
just that folder.

| Request under `/api/v1` | Behavior |
| --- | --- |
| `PATCH /sessions/:code` | The host sends `status: "playing"` to start round 1, `current_position` to advance by exactly one, or `status: "ended"` to close. At least two players and one question are required to start. |
| `GET /sessions/:code/question` or `GET /sessions/:code/questions/current` | A seated player gets the simultaneous question, choice IDs and indices, and server timestamps. The answer key is private. |
| `POST /sessions/:code/answers` | Submit `question_id` plus exactly one of `choice_id` or zero-based `choice_index`. The server sets points and timing. Duplicate answers return 409. |
| `GET /sessions/:code/state` | A seated player gets their own team, position, counters and legal directions, plus anonymous occupied board cells. |
| `POST /sessions/:code/moves` | Send `direction`: `up`, `down`, `left`, `right`, `up_left`, `up_right`, `down_left`, or `down_right`. One legal adjacent move spends the round's grant. |
| `GET /sessions/:code/leaderboard?limit=10` | A seated player, session host, or admin can read final ranks and teams once the game ends. |
| `GET /results?since=<ISO timestamp>` | The Hub key grants access to finished games and their completion records. |

Teams are randomized and balanced at the start. Team A starts on row 1 and
aims for row 15. Team B starts on row 15 and aims for row 1. Pawns occupy
one cell each. An illegal move preserves a grant while an alternative exists.
Advancing to the next question clears any unused grants. A pawn that reaches
its goal is finished and stays on its tile. A team with 15 finished pawns wins
automatically. The host can close a smaller practice match.

Correct, timely answers earn `round(base × (1 − elapsed / (2 × limit)))`, where
base is the question's points and elapsed and limit use the same units. A wrong
answer or one received after the limit earns zero and grants no movement.
Only the first answer per seat and question is recorded. The API serializes
round, answer and movement writes within each session.

The Board Wars leaderboard ranks pawn finish time, then more correct answers
and fewer wrong answers. Equal results share a rank. The Hub ranks completed
players by score using its separate contract. For Hub reporting, a player
completes the match by reaching their goal or answering every question on time.

## Week 14 · Server preparation

Set `CORS_ORIGINS` to a comma-separated list of browser origins. Board Wars
enables security headers via Helmet and serves public covers across origins.

For a local production rehearsal, create an empty disposable PostgreSQL
database and set `NODE_ENV=production`, `DATABASE_URL`, `HUB_API_KEY`,
`JWT_SECRET`, `CORS_ORIGINS`, `ADMIN_SCHOOL_ID` and `ADMIN_PASSWORD`.
Set `DB_SSL=true` when the PostgreSQL connection requires TLS.
Run `npm run start:render` and check `GET /api/v1/health` and
`POST /api/v1/auth/login` with the configured administrator. Startup migrates
the database and creates that administrator once. Demo seeders are for local
development and tests. The Blueprint prepares deployment configuration.

### How to run the tests

1. Set the local PostgreSQL connection fields in `.env`, including a base
   `DB_NAME`. Keep `DATABASE_URL` unset for tests.
2. Run `npm ci`, then `npm test` or `npm run test:coverage`. Jest creates
   `<DB_NAME>_test` when needed and rebuilds its public schema before each
   run. The test account needs permission to create the database or own an
   existing database with that name.
3. To run the official Week 14 scorecard, use a disposable development
   database and set `CHECK_WEEK=14` before running `npm run check`. The
   scorecard rebuilds that development database for the API checks and uses
   its separate test database for Jest.

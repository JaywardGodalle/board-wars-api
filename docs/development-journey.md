# Board Wars development journey

Student: Jayward Godalle
Section: BSCS 3-2

## M1 · Accounts, passwords and tokens

- Goal: replace the Week 11 development identity header with authenticated accounts and role checks.
- Changes: add a reversible password-hash migration and local demo seeder, registration and login, bearer-token identity, administrator role management, and Postman coverage.
- Design decision: legacy seed school IDs remain unchanged. The database rejects duplicates across dashed and undashed formats.
- Evidence: add the M1 PR link and verified run after pushing.
- Student notes: add actual work dates, time, individual contributions, reflections, and AI-use disclosure.

## M2 · Question bank

- Goal: give Board Wars hosts a reusable question bank with subject and grade metadata, ordered choices, and cover images.
- Changes: add paginated and searchable listings, owner-only nested content reads and writes, transactional choice updates, and PNG/JPEG uploads.
- Design decision: use the Board Wars zero-based correct choice index at the API boundary and persist correctness on the choice rows. Freeze sets when the first session references them.
- Evidence: local Postman run passed 151 assertions across 89 requests on disposable PostgreSQL. Add the M2 pull request link and Actions result after pushing.
- Student notes: add actual work dates, time, individual contributions, reflections, and AI-use disclosure.

## M3 · Gameplay

- Goal: run simultaneous timed rounds with hidden teams, scored answers, pawn movement, and final results.
- Changes: add the server question clock, transactional answer and move handling, secret team assignments, board state, final rankings, and a two-player Postman rehearsal.
- Design decisions: keep Week 12 account authentication for joining. Balance teams and assign pawns when the host starts. Keep the designed current-question route and add the module's shorter alias. Accept the design's choice index and the module's choice ID. Keep the final-only leaderboard and distinguish a Board Wars pawn finish from a completed quiz for the Hub.
- Student notes: add the M3 pull request link, actual work dates, time, individual contributions, reflections, and AI-use disclosure.
- Evidence: local Week 13 checks found two completed players in the Postman game. The collection passed 202 assertions across 117 requests.

## M4 · Server preparation and automated tests

- Goal: prepare production startup and verify the API with isolated tests.
- Changes: add Helmet and a CORS allow-list, PostgreSQL URL support, the kit Blueprint with Board Wars names, and migration-first administrator bootstrap. Add Jest and Supertest coverage for accounts, question sets, gameplay, and the Hub contract.
- Design decision: production startup never loads demo accounts. Jest refuses a database URL and rebuilds only the named test database. Browser CORS and Hub API authorization are separate checks.
- Student notes: add the two M4 pull request links, actual work dates and hours, individual contributions, reflections, and AI-use disclosure.
- Evidence: the local production rehearsal passed health, admin login, CORS, Helmet and restart. The Week 14 scorecard passed sections I–L, with 202 Postman assertions and 28 Jest tests at 83.31% line coverage. Its full Git-history check requires the GitHub clone.

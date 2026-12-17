const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

const api = '/api/v1';
let host;
let alice;
let bob;
let unseated;
let session;
let questionId;
let setId;

beforeAll(async () => {
  [host, alice, bob, unseated] = await Promise.all(['20990001', '20990002', '20990003', '20990006'].map(bearer));
  const set = await request(app).post(api + '/question-sets').set('Authorization', host).send({
    title: 'Week 14 gameplay fixture', description: 'Isolated full game',
    questions: [{ text: 'Eight directions?', choices: ['Yes', 'No'], correct_index: 0, points: 100 }],
  });
  expect(set.status).toBe(201);
  questionId = set.body.questions[0].question_id;
  setId = set.body.question_set_id;

  const game = await request(app).post(api + '/sessions').set('Authorization', host)
    .send({ question_set_id: setId });
  expect(game.status).toBe(201);
  session = api + '/sessions/' + game.body.code;
  for (const [token, nickname] of [[alice, 'Week 14 Alice'], [bob, 'Week 14 Bob']]) {
    const join = await request(app).post(session + '/players').set('Authorization', token).send({ nickname });
    expect(join.status).toBe(201);
  }
});
afterAll(() => sequelize.close());

const submit = (token, body = { question_id: questionId, choice_index: 0 }) =>
  request(app).post(session + '/answers').set('Authorization', token).send(body);

test('waiting game rejects answers', async () => {
  const waiting = await request(app).post(api + '/sessions').set('Authorization', host)
    .send({ question_set_id: setId });
  expect(waiting.status).toBe(201);
  const res = await request(app).post(api + '/sessions/' + waiting.body.code + '/answers')
    .set('Authorization', alice).send({ question_id: questionId, choice_index: 0 });
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe('SESSION_NOT_RUNNING');
});

test('a started game validates answers, grants one move, and publishes the result on close', async () => {
  const started = await request(app).patch(session).set('Authorization', host).send({ status: 'playing' });
  expect(started.status).toBe(200);
  expect(started.body.current_position).toBe(1);

  const current = await request(app).get(session + '/question').set('Authorization', alice);
  expect(current.status).toBe(200);
  expect(current.body).not.toHaveProperty('correct_index');
  expect(current.body.choices.every((choice) => !('is_correct' in choice))).toBe(true);

  const privateResult = await request(app).get(session + '/leaderboard').set('Authorization', alice);
  expect(privateResult.status).toBe(409);
  expect(privateResult.body.error.code).toBe('SESSION_NOT_ENDED');

  const blocked = await submit(unseated);
  expect(blocked.status).toBe(403);
  expect(blocked.body.error.code).toBe('NOT_SEATED');

  const invalid = await submit(alice, { question_id: questionId, choice_id: 2147483647 });
  expect(invalid.status).toBe(400);
  expect(invalid.body.error.code).toBe('INVALID_CHOICE');

  const first = await submit(alice);
  expect(first.status).toBe(201);
  expect(first.body).toMatchObject({ correct: true, completed: true, movement_available: true });
  const duplicate = await submit(alice);
  expect(duplicate.status).toBe(409);
  expect(duplicate.body.error.code).toBe('ANSWER_ALREADY_SUBMITTED');

  const direction = first.body.team === 'A' ? 'down' : 'up';
  const move = await request(app).post(session + '/moves').set('Authorization', alice).send({ direction });
  expect(move.status).toBe(201);
  expect(move.body.movement_available).toBe(false);
  const wrong = await submit(bob, { question_id: questionId, choice_index: 1 });
  expect(wrong.status).toBe(201);
  expect(wrong.body).toMatchObject({ correct: false, points: 0, movement_available: false });

  const ended = await request(app).patch(session).set('Authorization', host).send({ status: 'ended' });
  expect(ended.status).toBe(200);
  const leaderboard = await request(app).get(session + '/leaderboard').set('Authorization', alice);
  expect(leaderboard.status).toBe(200);
  expect(leaderboard.body.players[0]).toMatchObject({ nickname: 'Week 14 Alice', rank: 1, completed: true });
  const results = await request(app).get(api + '/results').set('X-Hub-Key', process.env.HUB_API_KEY);
  expect(results.body.results.find((game) => game.session_code === ended.body.code).podium[0].nickname).toBe('Week 14 Alice');
});

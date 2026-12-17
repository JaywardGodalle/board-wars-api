const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

const sets = '/api/v1/question-sets';
const question = { text: 'Which step follows M3?', choices: ['M4', 'M5'], correct_index: 0 };
let host;
let other;

beforeAll(async () => {
  [host, other] = await Promise.all([bearer('20990001'), bearer('20990005')]);
});
afterAll(() => sequelize.close());

async function createSet(title) {
  const res = await request(app).post(sets).set('Authorization', host).send({
    title, description: 'Week 14 integration fixture', questions: [question],
  });
  expect(res.status).toBe(201);
  return `${sets}/${res.body.question_set_id}`;
}

test('host can search and include a question with its ordered choices', async () => {
  const url = await createSet('Week 14 search subject');
  const result = await request(app).get(sets + '?q=search%20subject&limit=1').set('Authorization', host);
  expect(result.status).toBe(200);
  expect(result.body.meta.total).toBe(1);
  const view = await request(app).get(url + '?include=questions').set('Authorization', host);
  expect(view.status).toBe(200);
  expect(view.body.questions[0]).toMatchObject({ choices: question.choices, correct_index: 0 });
});

test('unknown set and another host produce the expected errors', async () => {
  const url = await createSet('Week 14 private set');
  const latter = await request(app).get(url + '/questions').set('Authorization', other);
  expect(latter.status).toBe(403);
  expect(latter.body.error.code).toBe('FORBIDDEN');
  const missing = await request(app).get(sets + '/2147483647').set('Authorization', host);
  expect(missing.status).toBe(404);
  expect(missing.body.error.code).toBe('QUESTION_SET_NOT_FOUND');
});

test('bad sort and multiple correct indices return validation errors', async () => {
  const url = await createSet('Week 14 validation set');
  const sort = await request(app).get(sets + '?sort=unknown').set('Authorization', host);
  const multiple = await request(app).post(url + '/questions').set('Authorization', host)
    .send({ ...question, correct_index: [0, 1] });
  for (const res of [sort, multiple]) {
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  }
});

test('a set is frozen once a session references it', async () => {
  const url = await createSet('Week 14 frozen set');
  const session = await request(app).post('/api/v1/sessions').set('Authorization', host).send({
    question_set_id: Number(url.split('/').pop()),
  });
  expect(session.status).toBe(201);
  const res = await request(app).delete(url).set('Authorization', host);
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe('QUESTION_SET_IN_USE');
});

const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

const sample = {
  school_id: '2040-9090', full_name: 'Week 14 Test',
  email: 'week14-account@example.test', password: 'BoardWarsTest24',
};

test('registration creates a player, hides the password, and supports login', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({ ...sample, role: 'ADMIN' });
  expect(res.status).toBe(201);
  expect(res.body.user.role).toBe('PLAYER');
  expect(res.body.user).not.toHaveProperty('password_hash');
  const login = await request(app).post('/api/v1/auth/login').send(sample);
  expect(login.status).toBe(200);
  expect(login.body.token).toEqual(expect.any(String));
});

test('registration rejects a weak password', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({ ...sample, password: 'short' });
  expect(res.status).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_FAILED');
});

test('duplicate school ID uses the database constraint error', async () => {
  const res = await request(app).post('/api/v1/auth/register').send({ ...sample, school_id: '2099-0001', email: 'week14-duplicate@example.test' });
  expect(res.status).toBe(409);
  expect(res.body.error.code).toBe('SCHOOL_ID_TAKEN');
});

test('missing credentials and an authenticated player cannot list users', async () => {
  const anonymous = await request(app).get('/api/v1/users');
  expect(anonymous.status).toBe(401);
  expect(anonymous.body.error.code).toBe('AUTH_REQUIRED');
  const forbidden = await request(app).get('/api/v1/users').set('Authorization', await bearer('20990002'));
  expect(forbidden.status).toBe(403);
  expect(forbidden.body.error.code).toBe('FORBIDDEN');
});

test('an administrator can list accounts and receives 404 for an unknown ID', async () => {
  const token = await bearer('20990007');
  const list = await request(app).get('/api/v1/users').set('Authorization', token);
  expect(list.status).toBe(200);
  expect(list.body.users.some((user) => user.role === 'ADMIN')).toBe(true);
  const missing = await request(app).patch('/api/v1/users/2147483647/role').set('Authorization', token).send({ role: 'HOST' });
  expect(missing.status).toBe(404);
  expect(missing.body.error.code).toBe('USER_NOT_FOUND');
});

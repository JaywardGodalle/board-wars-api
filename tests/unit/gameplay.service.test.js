jest.mock('../../src/models', () => ({
  sequelize: { transaction: jest.fn(async (action) => action({})) },
}));
jest.mock('../../src/repositories/gameplay.repository', () => ({
  orderedQuestions: jest.fn(), createAnswer: jest.fn(),
}));
jest.mock('../../src/repositories/player.repository', () => ({ findSeat: jest.fn() }));
jest.mock('../../src/repositories/session.repository', () => ({ update: jest.fn() }));
jest.mock('../../src/services/session.service', () => ({ find: jest.fn() }));

const { answer, pointsFor } = require('../../src/services/gameplay.service');
const games = require('../../src/repositories/gameplay.repository');
const players = require('../../src/repositories/player.repository');
const sessionRepository = require('../../src/repositories/session.repository');
const sessions = require('../../src/services/session.service');

test.each([
  [true, 0, 100],
  [true, 10000, 75],
  [true, 20000, 50],
  [false, 0, 0],
  [true, 20001, 0],
])('correct=%p elapsed=%i yields %i points', (correct, elapsed, points) => {
  expect(pointsFor({ points: 100, time_limit_sec: 20 }, correct, elapsed)).toBe(points);
});

test('an unseated player gets 403 without reading the round or writing state', async () => {
  sessions.find.mockResolvedValue({ status: 'playing', session_id: 22 });
  players.findSeat.mockResolvedValue(null);
  await expect(answer('123456', { user_id: 12 }, { question_id: 1, choice_id: 2 }))
    .rejects.toMatchObject({ status: 403, code: 'NOT_SEATED' });
  expect(games.orderedQuestions).not.toHaveBeenCalled();
  expect(games.createAnswer).not.toHaveBeenCalled();
  expect(sessionRepository.update).not.toHaveBeenCalled();
});

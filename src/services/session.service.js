const { randomInt } = require('node:crypto');
const { sequelize } = require('../models');
const { min_players } = require('../config/game-info');
const sessions = require('../repositories/session.repository');
const gameplay = require('../repositories/gameplay.repository');
const { startingSeats } = require('./board-rules');
const sets = require('../repositories/question-set.repository');
const players = require('../repositories/player.repository');
const { problem } = require('../errors/app-error');

async function find(code, transaction) {
  const session = await sessions.findByCode(code, transaction) ?? await sessions.findLegacyCode(code, transaction);
  if (!session) throw problem(404, 'SESSION_NOT_FOUND', 'The session was not found.');
  return session;
}

function create(setId, user) {
  return sequelize.transaction(async (transaction) => {
    const set = await sets.findById(setId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!set) throw problem(404, 'QUESTION_SET_NOT_FOUND', 'The question set was not found.');
    if (set.created_by !== user.user_id && user.role !== 'ADMIN') {
      throw problem(403, 'FORBIDDEN', 'This set belongs to another host.');
    }

    for (let attempt = 0; attempt < 10; attempt += 1) {
      const session_code = String(randomInt(100000, 1000000));
      if (await sessions.findLegacyCode(session_code)) continue;
      const session = await sessions.create({
        session_code, question_set_id: setId, host_id: user.user_id, status: 'waiting',
      }, transaction);
      if (session) return session;
    }
    throw problem(503, 'SESSION_CODE_UNAVAILABLE', 'A session code could not be assigned. Try again.');
  });
}

function change(code, { status, current_position }, user) {
  return sequelize.transaction(async (transaction) => {
    const session = await find(code, transaction);
    if (session.host_id !== user.user_id && user.role !== 'ADMIN') {
      throw problem(403, 'FORBIDDEN', 'This session belongs to another host.');
    }
    if (current_position !== undefined) {
      if (session.status !== 'playing' || !session.current_position) {
        throw problem(409, 'SESSION_NOT_RUNNING', 'Start the session before advancing.');
      }
      const rounds = await gameplay.orderedQuestions(session.question_set_id, transaction);
      if (session.current_position >= rounds.length) {
        throw problem(409, 'NO_MORE_QUESTIONS', 'There are no questions after this round.');
      }
      if (current_position !== session.current_position + 1) {
        throw problem(409, 'NOT_NEXT_QUESTION', 'Advance only to the next question.');
      }
      await gameplay.clearMoves(session.session_id, transaction);
      return sessions.update(session, { current_position, question_started_at: new Date() }, transaction);
    }
    if (session.status === 'ended' || session.status === status ||
        (status === 'playing' && session.status !== 'waiting')) {
      throw problem(409, 'INVALID_SESSION_STATE', 'This session cannot transition to that status.');
    }

    if (status === 'playing') {
      const seats = await players.list(session.session_id, transaction);
      if (seats.length < min_players) {
        throw problem(409, 'NOT_ENOUGH_PLAYERS', 'At least two players must join.');
      }
      const users = seats.map((seat) => seat.user_id);
      await players.lockUsers(users, transaction);
      if (await players.findRunningSeatElsewhere(session.session_id, users, transaction)) {
        throw problem(409, 'ALREADY_IN_GAME', 'A player is still seated in another running game.');
      }
      const rounds = await gameplay.orderedQuestions(session.question_set_id, transaction);
      if (!rounds.length) throw problem(409, 'NO_QUESTIONS', 'Add a question before creating a session to play.');
      for (const { seat, ...location } of startingSeats(seats)) {
        await seat.update(location, { transaction });
      }
      const now = new Date();
      return sessions.update(session, { status, started_at: now, current_position: 1, question_started_at: now }, transaction);
    }
    await gameplay.clearMoves(session.session_id, transaction);
    const dates = { ended_at: new Date() };
    return sessions.update(session, { status, ...dates }, transaction);
  });
}

module.exports = { find, create, change };

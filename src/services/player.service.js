const { sequelize } = require('../models');
const players = require('../repositories/player.repository');
const sessions = require('./session.service');
const { max_players } = require('../config/game-info');
const { problem } = require('../errors/app-error');

function join(code, nickname, user) {
  return sequelize.transaction(async (transaction) => {
    const session = await sessions.find(code, transaction);
    if (session.status === 'ended') throw problem(409, 'SESSION_ENDED', 'This session has already ended.');
    const existing = await players.findSeat(session.session_id, user.user_id, transaction);
    if (existing) {
      await players.touch(existing, transaction);
      return { session, player: existing, created: false };
    }

    await players.lockUsers([user.user_id], transaction);
    if (await players.findRunningSeatElsewhere(session.session_id, [user.user_id], transaction)) {
      throw problem(409, 'ALREADY_IN_GAME', 'Finish your other game first.');
    }
    if (session.status !== 'waiting') throw problem(409, 'SESSION_NOT_JOINABLE', 'This session has already started.');
    if (await players.count(session.session_id, transaction) >= max_players) {
      throw problem(409, 'SESSION_FULL', 'All seats are taken.');
    }

    const player = await players.create({ session_id: session.session_id, user_id: user.user_id, nickname }, transaction);
    return { session, player, created: true };
  });
}

async function list(code) {
  const session = await sessions.find(code);
  return players.list(session.session_id);
}

module.exports = { join, list };

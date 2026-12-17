const { Op } = require('sequelize');
const { SessionPlayer, Session, User } = require('../models');

function findSeat(sessionId, userId, transaction) {
  return SessionPlayer.findOne({ where: { session_id: sessionId, user_id: userId }, transaction });
}

function list(sessionId, transaction) {
  return SessionPlayer.findAll({
    where: { session_id: sessionId }, order: [['session_player_id', 'ASC']], transaction,
  });
}

function findRunningSeatElsewhere(sessionId, userIds, transaction) {
  return SessionPlayer.findOne({
    where: { user_id: { [Op.in]: userIds }, session_id: { [Op.ne]: sessionId } },
    include: [{ model: Session, where: { status: 'playing' }, attributes: [] }],
    transaction,
  });
}

async function lockUsers(userIds, transaction) {
  await User.findAll({
    where: { user_id: { [Op.in]: userIds } },
    attributes: ['user_id'],
    order: [['user_id', 'ASC']],
    transaction,
    lock: transaction.LOCK.UPDATE,
  });
}

module.exports = {
  findSeat, list, findRunningSeatElsewhere, lockUsers,
  count: (sessionId, transaction) => SessionPlayer.count({ where: { session_id: sessionId }, transaction }),
  create: (data, transaction) => SessionPlayer.create(data, { transaction }),
  touch: (seat, transaction) => seat.update({ updatedAt: new Date() }, { transaction, silent: false }),
};

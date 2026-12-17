const { Session } = require('../models');

function findByCode(code, transaction) {
  return Session.findOne({ where: { session_code: code }, transaction, lock: transaction?.LOCK.UPDATE });
}

function findLegacyCode(code, transaction) {
  const suffix = Number(code) - 100000;
  if (suffix > 9999) return null;
  return findByCode('BW' + String(suffix).padStart(4, '0'), transaction);
}

async function create(data, transaction) {
  const [session, created] = await Session.findOrCreate({
    where: { session_code: data.session_code },
    defaults: data,
    transaction,
  });
  return created ? session : null;
}

module.exports = { findByCode, findLegacyCode, create, update: (session, data, transaction) => session.update(data, { transaction }) };

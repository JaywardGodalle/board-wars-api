module.exports = (sequelize, t) => sequelize.define('Session', {
  session_id: { type: t.INTEGER, primaryKey: true, autoIncrement: true },
  session_code: t.STRING,
  question_set_id: t.INTEGER,
  host_id: t.INTEGER,
  status: t.STRING,
  started_at: t.DATE,
  ended_at: t.DATE,
}, { tableName: 'sessions', underscored: true });

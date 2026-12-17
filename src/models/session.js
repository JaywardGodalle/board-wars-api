module.exports = (sequelize, t) => sequelize.define('Session', {
  session_id: { type: t.INTEGER, primaryKey: true, autoIncrement: true },
  session_code: t.STRING,
  question_set_id: t.INTEGER,
  host_id: t.INTEGER,
  status: t.STRING,
  started_at: t.DATE,
  ended_at: t.DATE,
  current_position: t.INTEGER,
  question_started_at: t.DATE,
  winner_team: t.STRING,
}, { tableName: 'sessions', underscored: true });

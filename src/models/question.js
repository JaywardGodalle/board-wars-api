module.exports = (sequelize, t) => sequelize.define('Question', {
  question_id: { type: t.INTEGER, primaryKey: true, autoIncrement: true },
  question_set_id: t.INTEGER,
  question_text: t.TEXT,
  type: t.STRING,
  time_limit_sec: t.INTEGER,
  points: t.INTEGER,
}, { tableName: 'questions', underscored: true });

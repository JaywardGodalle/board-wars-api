module.exports = (sequelize, t) => sequelize.define('QuestionSet', {
  question_set_id: { type: t.INTEGER, primaryKey: true, autoIncrement: true },
  title: t.STRING,
  description: t.TEXT,
  subject: t.STRING,
  grade_level: t.STRING,
  cover: t.STRING,
  created_by: t.INTEGER,
}, { tableName: 'question_sets', underscored: true });

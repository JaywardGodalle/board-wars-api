module.exports = (sequelize, t) => sequelize.define('QuestionSet', {
  question_set_id: { type: t.INTEGER, primaryKey: true, autoIncrement: true },
  title: t.STRING,
  description: t.TEXT,
  created_by: t.INTEGER,
}, { tableName: 'question_sets', underscored: true });

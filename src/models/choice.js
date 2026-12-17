module.exports = (sequelize, t) => sequelize.define('Choice', {
  choice_id: { type: t.INTEGER, primaryKey: true, autoIncrement: true },
  question_id: t.INTEGER,
  choice_text: t.STRING,
  is_correct: t.BOOLEAN,
}, { tableName: 'choices', underscored: true });

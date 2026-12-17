module.exports = (sequelize, t) => sequelize.define('Answer', {
  answer_id: { type: t.INTEGER, primaryKey: true, autoIncrement: true },
  session_player_id: t.INTEGER,
  question_id: t.INTEGER,
  choice_id: t.INTEGER,
  is_correct: t.BOOLEAN,
  answered_at: t.DATE,
  elapsed_ms: t.INTEGER,
  points_awarded: t.INTEGER,
  late: t.BOOLEAN,
}, { tableName: 'answers', underscored: true });

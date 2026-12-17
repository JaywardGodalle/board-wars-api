module.exports = (sequelize, t) => sequelize.define('SessionPlayer', {
  session_player_id: { type: t.INTEGER, primaryKey: true, autoIncrement: true },
  session_id: t.INTEGER,
  user_id: t.INTEGER,
  nickname: t.STRING,
  score: { type: t.INTEGER, defaultValue: 0 },
  completed: { type: t.BOOLEAN, defaultValue: false },
}, { tableName: 'session_players', underscored: true });

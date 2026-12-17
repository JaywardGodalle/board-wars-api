module.exports = (sequelize, t) => sequelize.define('User', {
  user_id: { type: t.INTEGER, primaryKey: true, autoIncrement: true },
  school_id: t.STRING,
  full_name: t.STRING,
  email: t.STRING,
  role: t.STRING,
}, { tableName: 'users', underscored: true });

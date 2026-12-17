module.exports = (sequelize, t) => sequelize.define('User', {
  user_id: { type: t.INTEGER, primaryKey: true, autoIncrement: true },
  school_id: t.STRING,
  full_name: t.STRING,
  email: t.STRING,
  role: t.STRING,
  password_hash: t.STRING(60),
}, {
  tableName: 'users',
  underscored: true,
  defaultScope: { attributes: { exclude: ['password_hash'] } },
  scopes: { withPassword: { attributes: ['user_id', 'school_id', 'full_name', 'email', 'role', 'password_hash'] } },
});

// Both the API and sequelize-cli use these settings.
const env = require('./env');

const settings = {
  ...(env.db.url ? { use_env_variable: 'DATABASE_URL' } : {
    username: env.db.user,
    password: env.db.password,
    database: env.db.name,
    host: env.db.host,
    port: env.db.port,
  }),
  dialect: 'postgres',
  ...(env.db.ssl && { dialectOptions: { ssl: { rejectUnauthorized: true } } }),
  logging: false,
  seederStorage: 'sequelize',
  pool: { max: 10, min: 0, idle: 10000 },
};

module.exports = {
  development: settings,
  test: settings,
  production: settings,
};

// Loads local settings once and validates the selected connection mode.
require('dotenv').config({ quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';
if (!['development', 'test', 'production'].includes(nodeEnv)) {
  throw new Error('NODE_ENV must be development, test, or production.');
}
const databaseUrl = process.env.DATABASE_URL?.trim();
if (nodeEnv === 'test' && databaseUrl) {
  throw new Error('Test mode requires discrete DB settings. Unset DATABASE_URL.');
}
if (databaseUrl) {
  let parsed;
  try { parsed = new URL(databaseUrl); } catch { /* Report the setting name without the connection string. */ }
  if (!parsed || !['postgres:', 'postgresql:'].includes(parsed.protocol) || !parsed.hostname || parsed.pathname.length < 2) {
    throw new Error('DATABASE_URL must be a PostgreSQL connection URL with a database name.');
  }
}
const required = ['HUB_API_KEY', 'JWT_SECRET', 'CORS_ORIGINS'];
if (!databaseUrl) required.push('DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD');
const missing = required.filter((key) => !process.env[key]?.trim());
if (missing.length) throw new Error(`Missing required environment settings: ${missing.join(', ')}.`);

function port(key, value) {
  if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
    throw new Error(`${key} must be a TCP port from 1 to 65535.`);
  }
  return Number(value);
}

const corsOrigins = process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean);
if (corsOrigins.length === 0) throw new Error('CORS_ORIGINS needs at least one origin.');

const baseName = process.env.DB_NAME;
if (nodeEnv === 'test' && !/^[a-zA-Z_][a-zA-Z0-9_]{0,57}$/.test(baseName)) {
  throw new Error('In test mode DB_NAME must be a database identifier of 1 to 58 characters.');
}
const databaseName = nodeEnv === 'test' ? `${baseName}_test` : baseName;

module.exports = {
  nodeEnv,
  port: port('PORT', process.env.PORT || '3001'),
  hubApiKey: process.env.HUB_API_KEY,
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  bcryptRounds: 10,
  corsOrigins,
  db: {
    url: databaseUrl,
    ssl: process.env.DB_SSL === 'true',
    host: process.env.DB_HOST,
    port: databaseUrl ? undefined : port('DB_PORT', process.env.DB_PORT),
    name: databaseName,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  },
};

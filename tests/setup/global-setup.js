// Jest builds a separate database before running any tests.
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { Client } = require('pg');

module.exports = async () => {
  process.env.NODE_ENV = 'test';
  const { db } = require('../../src/config/env');
  if (!db.name.endsWith('_test') || db.url) throw new Error('Refusing to reset a non-test database.');

  const client = new Client({
    host: db.host, port: db.port, user: db.user, password: db.password,
    database: 'postgres', ...(db.ssl && { ssl: { rejectUnauthorized: true } }),
  });
  await client.connect();
  try {
    const existing = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [db.name]);
    if (existing.rowCount === 0) await client.query(`CREATE DATABASE "${db.name}"`);
  } catch (error) {
    if (error.code !== '42P04') throw error; // duplicate_database
  } finally {
    await client.end();
  }

  const cwd = path.resolve(__dirname, '../..');
  const run = (...args) => execFileSync(process.execPath, args, { cwd, stdio: 'inherit' });
  const cli = require.resolve('sequelize-cli/lib/sequelize');
  run('scripts/db-wipe.js');
  run(cli, 'db:migrate');
  run(cli, 'db:seed:all');
};

const users = require('../repositories/user.repository');
const password = require('../security/password');
const token = require('../security/token');
const env = require('../config/env');
const { problem } = require('../errors/app-error');

async function register({ school_id, full_name, email, password: raw }) {
  return users.create({ school_id, full_name, email, role: 'PLAYER', password_hash: await password.hash(raw) });
}

async function login({ school_id, password: raw }) {
  const user = await users.findForLogin(school_id);
  const hash = Buffer.byteLength(raw, 'utf8') <= 72 ? user?.password_hash : null;
  const matches = await password.matches(raw, hash);
  if (!user || !matches) throw problem(401, 'INVALID_CREDENTIALS', 'School ID or password is incorrect.');
  return { user, token: token.issue(user), token_type: 'Bearer', expires_in: env.jwt.expiresIn };
}

async function changeRole(id, role, actorId) {
  if (id === actorId) throw problem(409, 'SELF_ROLE_CHANGE', 'You cannot change your own role.');
  const user = await users.findById(id);
  if (!user) throw problem(404, 'USER_NOT_FOUND', 'The account was not found.');
  return users.setRole(user, role);
}

module.exports = { register, login, changeRole, list: users.list };

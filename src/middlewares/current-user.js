const { verify } = require('../security/token');
const { findById } = require('../repositories/user.repository');
const { problem } = require('../errors/app-error');

function invalidToken() {
  return problem(401, 'INVALID_TOKEN', 'The bearer token is invalid or expired.');
}

async function currentUser(req, res, next) {
  const authorization = req.get('Authorization');
  if (!authorization) return next();

  const bearer = /^Bearer ([^\s]+)$/i.exec(authorization);
  if (!bearer) throw invalidToken();

  let payload;
  try {
    payload = verify(bearer[1]);
  } catch {
    throw invalidToken();
  }
  if (!/^[1-9]\d*$/.test(payload?.sub) || Number(payload.sub) > 2147483647) throw invalidToken();
  req.user = await findById(Number(payload.sub));
  if (!req.user) throw invalidToken();
  next();
}

module.exports = currentUser;

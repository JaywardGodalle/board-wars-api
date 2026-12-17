const { problem } = require('../errors/app-error');

module.exports = function requireUser(...roles) {
  return function guard(req, res, next) {
    if (!req.user) throw problem(401, 'AUTH_REQUIRED', 'A seeded development account is required.');
    if (roles.length && !roles.includes(req.user.role)) {
      throw problem(403, 'FORBIDDEN', 'This account cannot perform this action.');
    }
    next();
  };
};

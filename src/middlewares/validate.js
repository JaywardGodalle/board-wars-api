const { validationResult } = require('express-validator');
const { problem } = require('../errors/app-error');

module.exports = function validate(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  const details = errors.array({ onlyFirstError: true }).map(({ path, msg }) => ({ field: path ?? 'body', message: msg }));
  throw problem(400, 'VALIDATION_FAILED', details[0].message, details);
};

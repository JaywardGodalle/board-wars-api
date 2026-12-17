const constraintMap = require('../errors/constraint-map');

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const constraint = err.original?.constraint ?? err.parent?.constraint;
  if (constraint && Object.hasOwn(constraintMap, constraint)) {
    return res.status(409).json({ error: constraintMap[constraint] });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'The request body must be valid JSON.' } });
  }
  if (err.status >= 400 && err.status < 500) {
    const { code = 'BAD_REQUEST', message, details } = err;
    return res.status(err.status).json({ error: { code, message, ...(details && { details }) } });
  }

  // Avoid recording database parameters, headers, or request bodies.
  console.error('Request failed:', err.name, err.original?.code ?? '');
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on the server.' } });
}

module.exports = errorHandler;

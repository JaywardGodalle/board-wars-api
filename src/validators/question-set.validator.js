const { body, param } = require('express-validator');

const title = () => body('title').isString().bail().trim().isLength({ min: 3, max: 80 })
  .withMessage('Title must have 3 to 80 characters.');
const description = () => body('description').isString().bail().trim().isLength({ min: 1 })
  .withMessage('Description must be nonempty text.');

module.exports = {
  id: param('id').isInt({ min: 1, max: 2147483647 }).withMessage('Use a positive question-set ID.').toInt(),
  create: [title(), description()],
  update: [title().optional(), description().optional()],
};

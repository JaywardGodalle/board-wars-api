const { body, param, query } = require('express-validator');
const { pageRules, sortRules } = require('./list.validator');
const { normalizeQuestion } = require('./question.validator');

const title = () => body('title').isString().bail().trim().isLength({ min: 3, max: 80 })
  .withMessage('Title must have 3 to 80 characters.');
const description = () => body('description').isString().bail().trim().isLength({ min: 1 })
  .withMessage('Description must be nonempty text.');
const label = (key, max) => body(key).optional().isString().bail().trim().isLength({ min: 1, max });
const id = (key) => param(key).isInt({ min: 1, max: 2147483647 }).toInt();

module.exports = {
  id: id('id'),
  questionId: id('questionId'),
  list: [
    ...pageRules,
    ...sortRules(['question_set_id', 'title', 'subject', 'grade_level', 'created_at', 'updated_at']),
    query('q').optional().isString().bail().trim().isLength({ max: 120 }),
  ],
  read: query('include').optional().isIn(['questions']),
  create: [
    title(), description(), label('subject', 80), label('grade_level', 40),
    body('questions').optional().isArray({ min: 1, max: 100 }),
    body('questions.*').custom((question) => { normalizeQuestion(question); return true; }),
  ],
  update: [title().optional(), description().optional(), label('subject', 80), label('grade_level', 40)],
};

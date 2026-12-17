const { body, param, query } = require('express-validator');
const { directions } = require('../services/board-rules');

const id = (field) => body(field).isInt({ min: 1, max: 2147483647 }).toInt();
const oneOf = (first, second) => body().custom((value) => {
  if ((value?.[first] !== undefined) === (value?.[second] !== undefined)) {
    throw new Error(`Provide exactly one of ${first} or ${second}.`);
  }
  return true;
});

module.exports = {
  code: param('code').matches(/^[1-9]\d{5}$/).withMessage('Use a six-digit code.'),
  questionSetId: id('question_set_id').withMessage('Use a positive question-set ID.'),
  change: [
    oneOf('status', 'current_position'),
    body('status').optional().isIn(['playing', 'ended']).withMessage('Use playing or ended.'),
    id('current_position').optional(),
  ],
  nickname: body('nickname').isString().bail().trim().isLength({ min: 2, max: 20 })
    .withMessage('Nickname must have 2 to 20 characters.'),
  answer: [
    oneOf('choice_id', 'choice_index'),
    id('question_id'), id('choice_id').optional(),
    body('choice_index').optional().isInt({ min: 0, max: 3 }).toInt(),
  ],
  move: body('direction').isIn(Object.keys(directions)),
  limit: query('limit').optional().isInt({ min: 1, max: 30 }).toInt(),
};

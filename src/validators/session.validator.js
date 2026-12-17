const { body, param } = require('express-validator');

module.exports = {
  code: param('code').matches(/^[1-9]\d{5}$/).withMessage('Use a six-digit code.'),
  questionSetId: body('question_set_id').isInt({ min: 1, max: 2147483647 })
    .withMessage('Use a positive question-set ID.').toInt(),
  status: body('status').isIn(['playing', 'ended']).withMessage('Use playing or ended.'),
  nickname: body('nickname').isString().bail().trim().isLength({ min: 2, max: 20 })
    .withMessage('Nickname must have 2 to 20 characters.'),
};

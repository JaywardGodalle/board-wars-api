const { body, param } = require('express-validator');

const schoolId = () => body('school_id').isString().withMessage('School ID must be text.').bail().trim().notEmpty();
const password = () => body('password').isString().withMessage('Password must be text.').bail().notEmpty();

module.exports = {
  register: [
    schoolId().matches(/^\d{4}-\d{4}$/).withMessage('Use a school ID in 0000-0000 format.'),
    body('full_name').isString().bail().trim().isLength({ min: 1, max: 255 }),
    body('email').isString().bail().trim().isLength({ max: 254 }).bail().isEmail().bail()
      .customSanitizer((email) => email.toLowerCase()),
    password().custom((value) => value.length >= 8 && Buffer.byteLength(value, 'utf8') <= 72 && /[a-z]/i.test(value) && /\d/.test(value))
      .withMessage('Use 8 to 72 characters, at most 72 bytes, with a letter and a number.'),
  ],
  login: [schoolId(), password()],
  role: [
    param('id').isInt({ min: 1, max: 2147483647 }).toInt(),
    body('role').isString().bail().isIn(['PLAYER', 'HOST', 'ADMIN']),
  ],
};

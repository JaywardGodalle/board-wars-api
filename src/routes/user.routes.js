const { Router } = require('express');
const auth = require('../controllers/auth.controller');
const { role } = require('../validators/auth.validator');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');

const router = Router();
router.use(currentUser, requireUser('ADMIN'));
router.get('/', auth.list);
router.patch('/:id/role', role, validate, auth.changeRole);

module.exports = router;

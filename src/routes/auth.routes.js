const { Router } = require('express');
const auth = require('../controllers/auth.controller');
const rules = require('../validators/auth.validator');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');

const router = Router();
router.post('/register', rules.register, validate, auth.register);
router.post('/login', rules.login, validate, auth.login);
router.get('/me', currentUser, requireUser(), auth.me);

module.exports = router;

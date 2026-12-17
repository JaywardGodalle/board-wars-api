const { Router } = require('express');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/session.validator');
const controller = require('../controllers/session.controller');

const router = Router();
const host = requireUser('HOST', 'ADMIN');

router.post('/', currentUser, host, rules.questionSetId, validate, controller.create);
router.get('/:code', rules.code, validate, controller.get);
router.patch('/:code', currentUser, host, rules.code, rules.status, validate, controller.change);
router.post('/:code/players', currentUser, requireUser('PLAYER'), rules.code, rules.nickname, validate, controller.join);
router.get('/:code/players', rules.code, validate, controller.listPlayers);

module.exports = router;

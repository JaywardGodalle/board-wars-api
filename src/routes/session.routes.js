const { Router } = require('express');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/session.validator');
const controller = require('../controllers/session.controller');

const router = Router();
const host = requireUser('HOST', 'ADMIN');
const player = requireUser('PLAYER');
const signedIn = requireUser();

router.post('/', currentUser, host, rules.questionSetId, validate, controller.create);
router.get('/:code', rules.code, validate, controller.get);
router.patch('/:code', currentUser, host, rules.code, rules.change, validate, controller.change);
router.post('/:code/players', currentUser, player, rules.code, rules.nickname, validate, controller.join);
router.get('/:code/players', rules.code, validate, controller.listPlayers);

router.get(['/:code/question', '/:code/questions/current'], currentUser, player, rules.code, validate, controller.currentQuestion);
router.post('/:code/answers', currentUser, player, rules.code, rules.answer, validate, controller.answer);
router.post('/:code/moves', currentUser, player, rules.code, rules.move, validate, controller.move);
router.get('/:code/state', currentUser, player, rules.code, validate, controller.state);
router.get('/:code/leaderboard', currentUser, signedIn, rules.code, rules.limit, validate, controller.leaderboard);

module.exports = router;

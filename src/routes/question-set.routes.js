const { Router } = require('express');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/question-set.validator');
const controller = require('../controllers/question-set.controller');

const router = Router();
router.use(currentUser, requireUser('HOST', 'ADMIN'));
router.get('/', controller.list);
router.post('/', rules.create, validate, controller.create);
router.get('/:id', rules.id, validate, controller.read);
router.patch('/:id', rules.id, rules.update, validate, controller.update);
router.delete('/:id', rules.id, validate, controller.remove);

module.exports = router;

const { Router } = require('express');
const currentUser = require('../middlewares/current-user');
const requireUser = require('../middlewares/require-user');
const uploadCover = require('../middlewares/upload-cover');
const validate = require('../middlewares/validate');
const rules = require('../validators/question-set.validator');
const controller = require('../controllers/question-set.controller');

const router = Router();
router.use(currentUser, requireUser('HOST', 'ADMIN'));
router.get('/', rules.list, validate, controller.list);
router.post('/', rules.create, validate, controller.create);
router.get('/:id', rules.id, rules.read, validate, controller.read);
router.patch('/:id', rules.id, rules.update, validate, controller.update);
router.delete('/:id', rules.id, validate, controller.remove);

router.get('/:id/questions', rules.id, validate, controller.listQuestions);
router.post('/:id/questions', rules.id, validate, controller.createQuestion);
router.patch('/:id/questions/:questionId', rules.id, rules.questionId, validate, controller.updateQuestion);
router.delete('/:id/questions/:questionId', rules.id, rules.questionId, validate, controller.removeQuestion);
router.put('/:id/cover', rules.id, validate, uploadCover, controller.uploadCover);

module.exports = router;

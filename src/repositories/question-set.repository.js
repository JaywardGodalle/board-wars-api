const { QuestionSet } = require('../models');

function list(ownerId) {
  return QuestionSet.findAll({
    where: ownerId == null ? {} : { created_by: ownerId },
    order: [['question_set_id', 'ASC']],
  });
}

function findById(id, options) {
  return QuestionSet.findByPk(id, options);
}

module.exports = {
  list, findById,
  create: (data) => QuestionSet.create(data),
  update: (set, data) => set.update(data),
  remove: (set) => set.destroy(),
};

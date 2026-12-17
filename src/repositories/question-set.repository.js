const { Op } = require('sequelize');
const { QuestionSet, Question, Choice, Session } = require('../models');
const { toOffset } = require('../utils/paginate');

const includeChoices = { model: Choice, as: 'choices' };
const includeQuestions = { model: Question, as: 'questions', include: [includeChoices] };

function list(ownerId, pagination) {
  const { q, sort = 'question_set_id', order = 'asc' } = pagination;
  const where = ownerId == null ? {} : { created_by: ownerId };
  if (q) {
    const escaped = q.replace(/[\\%_]/g, '\\$&');
    where[Op.or] = ['title', 'description', 'subject'].map((field) => ({
      [field]: { [Op.iLike]: `%${escaped}%` },
    }));
  }
  const columns = { created_at: 'createdAt', updated_at: 'updatedAt' };
  const sorting = [[columns[sort] ?? sort, order.toUpperCase()]];
  if (sort !== 'question_set_id') sorting.push(['question_set_id', 'ASC']);
  return QuestionSet.findAndCountAll({ where, order: sorting, ...toOffset(pagination) });
}

const findById = (id, options) => QuestionSet.findByPk(id, options);
const withQuestions = (id) => findById(id, {
  include: [includeQuestions],
  order: [[includeQuestions, 'question_id', 'ASC'], [includeQuestions, includeChoices, 'choice_id', 'ASC']],
});

const findQuestion = (id, questionId, transaction) => Question.findOne({
  where: { question_set_id: id, question_id: questionId },
  include: [includeChoices],
  order: [[includeChoices, 'choice_id', 'ASC']],
  transaction,
});

const isUsed = (id, transaction) => Session.findOne({
  attributes: ['session_id'], where: { question_set_id: id }, transaction,
});

async function saveQuestion(id, existing, question, transaction) {
  const { text, type, time_limit_sec, points, choices, correct_index } = question;
  const fields = { question_text: text, type, time_limit_sec, points };
  const row = existing
    ? await existing.update(fields, { transaction })
    : await Question.create({ ...fields, question_set_id: id }, { transaction });
  if (existing) await Choice.destroy({ where: { question_id: row.question_id }, transaction });
  await Choice.bulkCreate(choices.map((choice_text, index) => ({
    question_id: row.question_id, choice_text, is_correct: index === correct_index,
  })), { transaction });
  return findQuestion(id, row.question_id, transaction);
}

module.exports = {
  list, findById, withQuestions, findQuestion, isUsed, saveQuestion,
  create: (data, transaction) => QuestionSet.create(data, { transaction }),
};

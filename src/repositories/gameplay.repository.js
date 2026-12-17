const { Answer, Choice, Question, SessionPlayer } = require('../models');

const orderedQuestions = (setId, transaction) => Question.findAll({
  attributes: ['question_id'],
  where: { question_set_id: setId },
  order: [['question_id', 'ASC']],
  transaction,
});

const loadQuestion = (questionId, transaction) => Question.findByPk(questionId, {
  include: [{ model: Choice, as: 'choices' }],
  order: [[{ model: Choice, as: 'choices' }, 'choice_id', 'ASC']],
  transaction,
});

const clearMoves = (sessionId, transaction) => SessionPlayer.update({ movement_available: false }, {
  where: { session_id: sessionId, movement_available: true }, transaction,
});

const countTimelyAnswers = (playerId, questionIds, transaction) => Answer.count({
  where: { session_player_id: playerId, question_id: questionIds, late: false }, transaction,
});

module.exports = { orderedQuestions, loadQuestion, clearMoves, countTimelyAnswers,
  createAnswer: (data, transaction) => Answer.create(data, { transaction }) };

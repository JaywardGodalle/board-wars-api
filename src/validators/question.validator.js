const { problem } = require('../errors/app-error');

function invalid(message) {
  throw problem(400, 'VALIDATION_FAILED', message);
}

function normalizeQuestion(input, previous = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) invalid('Send a question object.');
  const { text = previous.text, type = previous.type ?? 'multiple_choice',
    choices = previous.choices, correct_index = previous.correct_index,
    time_limit_sec = previous.time_limit_sec ?? 20, points = previous.points ?? 1 } = input;

  if (typeof text !== 'string' || !text.trim()) invalid('Question text is required.');
  if (!['multiple_choice', 'true_false'].includes(type)) invalid('Select a supported question type.');
  if (!Array.isArray(choices) || choices.length < 2 || choices.length > 4 ||
      (type === 'true_false' && choices.length !== 2)) invalid('Send 2 to 4 choices, or exactly 2 for true/false.');
  if (choices.some((choice) => typeof choice !== 'string' || !choice.trim() || choice.trim().length > 120)) {
    invalid('Each choice must have 1 to 120 characters.');
  }
  if (!Number.isInteger(correct_index) || correct_index < 0 || correct_index >= choices.length) {
    invalid('Select exactly one correct choice using a valid zero-based correct_index.');
  }
  if (!Number.isInteger(time_limit_sec) || time_limit_sec < 5 || time_limit_sec > 60) {
    invalid('time_limit_sec must be an integer from 5 to 60.');
  }
  if (!Number.isInteger(points) || points < 1 || points > 2147483647) invalid('points must be a positive integer.');
  return { text: text.trim(), type, choices: choices.map((choice) => choice.trim()), correct_index, time_limit_sec, points };
}

module.exports = { normalizeQuestion };

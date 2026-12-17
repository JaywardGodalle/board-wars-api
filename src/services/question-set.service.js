const { randomUUID } = require('node:crypto');
const { writeFile, unlink } = require('node:fs/promises');
const path = require('node:path');
const { sequelize } = require('../models');
const sets = require('../repositories/question-set.repository');
const { problem } = require('../errors/app-error');
const { normalizeQuestion } = require('../validators/question.validator');

const coverDir = path.join(__dirname, '..', '..', 'uploads', 'covers');

function authorize(set, user, ownerOnly) {
  if (!set) throw problem(404, 'QUESTION_SET_NOT_FOUND', 'The question set was not found.');
  if (set.created_by !== user.user_id && (ownerOnly || user.role !== 'ADMIN')) {
    throw problem(403, 'FORBIDDEN', 'This set belongs to another host.');
  }
  return set;
}

function questionJson(row, index) {
  return {
    question_id: row.question_id,
    ...(index === undefined ? {} : { position: index + 1 }),
    text: row.question_text,
    type: row.type,
    time_limit_sec: row.time_limit_sec,
    points: row.points,
    choices: row.choices.map((choice) => choice.choice_text),
    correct_index: row.choices.findIndex((choice) => choice.is_correct),
  };
}

async function read(id, user, include = false) {
  const set = include ? await sets.withQuestions(id) : await sets.findById(id);
  return authorize(set, user, include);
}

// Session creation locks the same row before referencing it. This serializes
// the first use of a set with changes to its metadata, cover and questions.
function change(id, user, operation, ownerOnly = false) {
  return sequelize.transaction(async (transaction) => {
    const set = authorize(await sets.findById(id, { transaction, lock: transaction.LOCK.UPDATE }), user, ownerOnly);
    if (await sets.isUsed(id, transaction)) {
      throw problem(409, 'QUESTION_SET_IN_USE', 'A session already uses this question set.');
    }
    return operation(set, transaction);
  });
}

async function findQuestion(id, questionId, transaction) {
  const row = await sets.findQuestion(id, questionId, transaction);
  if (!row) throw problem(404, 'QUESTION_NOT_FOUND', 'The question was not found in this set.');
  return row;
}

function create({ questions, ...data }, user) {
  return sequelize.transaction(async (transaction) => {
    const set = await sets.create({ ...data, created_by: user.user_id }, transaction);
    if (questions) {
      set.questions = [];
      for (const question of questions) {
        set.questions.push(await sets.saveQuestion(set.question_set_id, null, normalizeQuestion(question), transaction));
      }
    }
    return set;
  });
}

async function removeCover(url) {
  if (!url) return;
  try {
    await unlink(path.join(coverDir, path.basename(url)));
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('Could not remove an unused question-set cover.');
  }
}

async function upload(id, file, user) {
  const filename = `set-${id}-${randomUUID()}${file.extension}`;
  const url = `/uploads/covers/${filename}`;
  let previous;
  let written = false;
  let result;
  try {
    result = await change(id, user, async (set, transaction) => {
      await writeFile(path.join(coverDir, filename), file.buffer, { flag: 'wx' });
      written = true;
      previous = set.cover;
      return set.update({ cover: url }, { transaction });
    }, true);
  } catch (error) {
    if (written) await removeCover(url);
    throw error;
  }
  await removeCover(previous);
  return result;
}

module.exports = {
  list: (user, pagination) => sets.list(user.role === 'ADMIN' ? null : user.user_id, pagination),
  read, create, questionJson, upload,
  update: (id, data, user) => change(id, user, (set, transaction) => set.update(data, { transaction })),
  async remove(id, user) {
    const cover = await change(id, user, async (set, transaction) => {
      await set.destroy({ transaction });
      return set.cover;
    });
    await removeCover(cover);
  },
  async listQuestions(id, user) {
    return (await read(id, user, true)).questions.map(questionJson);
  },
  addQuestion: (id, body, user) => {
    const question = normalizeQuestion(body);
    return change(id, user, async (_set, transaction) =>
      questionJson(await sets.saveQuestion(id, null, question, transaction)), true);
  },
  updateQuestion: (id, questionId, body, user) =>
    change(id, user, async (_set, transaction) => {
      const fields = ['text', 'type', 'time_limit_sec', 'points', 'choices', 'correct_index'];
      if (!fields.some((field) => Object.hasOwn(body ?? {}, field))) {
        throw problem(400, 'VALIDATION_FAILED', 'Send at least one editable question field.');
      }
      const existing = await findQuestion(id, questionId, transaction);
      if (body?.choices !== undefined && body.correct_index === undefined) {
        throw problem(400, 'VALIDATION_FAILED', 'Send correct_index when replacing the choices.');
      }
      const question = normalizeQuestion(body, questionJson(existing));
      return questionJson(await sets.saveQuestion(id, existing, question, transaction));
    }, true),
  removeQuestion: (id, questionId, user) => change(id, user, async (_set, transaction) => {
    const row = await findQuestion(id, questionId, transaction);
    await row.destroy({ transaction });
  }, true),
};

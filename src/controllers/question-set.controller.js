const { matchedData } = require('express-validator');
const service = require('../services/question-set.service');
const { problem } = require('../errors/app-error');
const { envelope } = require('../utils/paginate');

const params = (req) => matchedData(req, { locations: ['params'] });
const body = (req) => matchedData(req, { locations: ['body'] });
const query = (req) => matchedData(req, { locations: ['query'] });

function toJson(set) {
  const { question_set_id, title, description, subject, grade_level, cover, created_by, createdAt, updatedAt, questions } = set;
  return {
    question_set_id, title, description, subject, grade_level, cover, created_by,
    created_at: createdAt, updated_at: updatedAt,
    ...(questions ? { questions: questions.map(service.questionJson) } : {}),
  };
}

module.exports = {
  async list(req, res) {
    const pagination = query(req);
    const { rows, count } = await service.list(req.user, pagination);
    res.json(envelope(rows.map(toJson), count, pagination));
  },
  async read(req, res) {
    res.json(toJson(await service.read(params(req).id, req.user, query(req).include === 'questions')));
  },
  async create(req, res) {
    res.status(201).json(toJson(await service.create(body(req), req.user)));
  },
  async update(req, res) {
    const data = body(req);
    if (!Object.keys(data).length) throw problem(400, 'VALIDATION_FAILED', 'Send at least one editable field.');
    res.json(toJson(await service.update(params(req).id, data, req.user)));
  },
  async remove(req, res) {
    await service.remove(params(req).id, req.user);
    res.status(204).end();
  },
  async listQuestions(req, res) {
    res.json(await service.listQuestions(params(req).id, req.user));
  },
  async createQuestion(req, res) {
    res.status(201).json(await service.addQuestion(params(req).id, req.body, req.user));
  },
  async updateQuestion(req, res) {
    const { id, questionId } = params(req);
    res.json(await service.updateQuestion(id, questionId, req.body, req.user));
  },
  async removeQuestion(req, res) {
    const { id, questionId } = params(req);
    await service.removeQuestion(id, questionId, req.user);
    res.status(204).end();
  },
  async uploadCover(req, res) {
    res.json(toJson(await service.upload(params(req).id, req.file, req.user)));
  },
};

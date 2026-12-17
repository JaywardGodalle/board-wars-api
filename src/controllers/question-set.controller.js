const { matchedData } = require('express-validator');
const service = require('../services/question-set.service');
const { problem } = require('../errors/app-error');

function toJson(set) {
  const { question_set_id, title, description, created_by, createdAt, updatedAt } = set;
  return { question_set_id, title, description, created_by, created_at: createdAt, updated_at: updatedAt };
}

module.exports = {
  async list(req, res) {
    res.json((await service.list(req.user)).map(toJson));
  },
  async read(req, res) {
    const { id } = matchedData(req, { locations: ['params'] });
    res.json(toJson(await service.read(id, req.user)));
  },
  async create(req, res) {
    const data = matchedData(req, { locations: ['body'] });
    res.status(201).json(toJson(await service.create(data, req.user)));
  },
  async update(req, res) {
    const { id } = matchedData(req, { locations: ['params'] });
    const data = matchedData(req, { locations: ['body'] });
    if (!Object.keys(data).length) throw problem(400, 'VALIDATION_FAILED', 'Send at least one editable field.');
    res.json(toJson(await service.update(id, data, req.user)));
  },
  async remove(req, res) {
    const { id } = matchedData(req, { locations: ['params'] });
    await service.remove(id, req.user);
    res.status(204).end();
  },
};

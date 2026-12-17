const { matchedData } = require('express-validator');
const sessions = require('../services/session.service');
const players = require('../services/player.service');
const { sessionJson, playerJson } = require('../views/session');

module.exports = {
  async create(req, res) {
    const { question_set_id } = matchedData(req);
    res.status(201).json(sessionJson(await sessions.create(question_set_id, req.user)));
  },
  async get(req, res) {
    const { code } = matchedData(req);
    res.json(sessionJson(await sessions.find(code)));
  },
  async change(req, res) {
    const { code, status } = matchedData(req);
    res.json(sessionJson(await sessions.change(code, status, req.user)));
  },
  async join(req, res) {
    const { code, nickname } = matchedData(req);
    const { player, session, created } = await players.join(code, nickname, req.user);
    res.status(created ? 201 : 200).json({
      ...playerJson(player), rejoined: !created, session: sessionJson(session),
    });
  },
  async listPlayers(req, res) {
    const { code } = matchedData(req);
    res.json((await players.list(code)).map(playerJson));
  },
};

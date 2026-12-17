const { matchedData } = require('express-validator');
const sessions = require('../services/session.service');
const gameplay = require('../services/gameplay.service');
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
    const { code, ...change } = matchedData(req);
    res.json(sessionJson(await sessions.change(code, change, req.user)));
  },
  async join(req, res) {
    const { code, nickname } = matchedData(req);
    const { player, session, created } = await players.join(code, nickname, req.user);
    res.status(created ? 201 : 200).json({
      ...playerJson(player), rejoined: !created, session: sessionJson(session),
    });
  },
  async currentQuestion(req, res) {
    const { code } = matchedData(req);
    res.json(await gameplay.currentQuestion(code, req.user));
  },
  async answer(req, res) {
    const { code, ...answer } = matchedData(req);
    res.status(201).json(await gameplay.answer(code, req.user, answer));
  },
  async move(req, res) {
    const { code, direction } = matchedData(req);
    res.status(201).json(await gameplay.move(code, req.user, direction));
  },
  async state(req, res) {
    const { code } = matchedData(req);
    res.json(await gameplay.state(code, req.user));
  },
  async leaderboard(req, res) {
    const { code, limit } = matchedData(req);
    res.json(await gameplay.leaderboard(code, req.user, limit));
  },
  async listPlayers(req, res) {
    const { code } = matchedData(req);
    res.json((await players.list(code)).map(playerJson));
  },
};

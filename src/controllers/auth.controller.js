const { matchedData } = require('express-validator');
const auth = require('../services/auth.service');

function toJson({ user_id, school_id, full_name, email, role }) {
  return { user_id, school_id, full_name, email, role };
}

module.exports = {
  async register(req, res) {
    res.status(201).json({ user: toJson(await auth.register(matchedData(req))) });
  },
  async login(req, res) {
    const { user, ...credentials } = await auth.login(matchedData(req));
    res.json({ ...credentials, user: toJson(user) });
  },
  me(req, res) {
    res.json({ user: toJson(req.user) });
  },
  async list(req, res) {
    res.json({ users: (await auth.list()).map(toJson) });
  },
  async changeRole(req, res) {
    const { id, role } = matchedData(req);
    res.json({ user: toJson(await auth.changeRole(id, role, req.user.user_id)) });
  },
};

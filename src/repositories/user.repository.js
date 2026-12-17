const { Op } = require('sequelize');
const { User } = require('../models');

async function findForLogin(schoolId) {
  const compact = schoolId.replaceAll('-', '');
  const forms = /^\d{8}$/.test(compact)
    ? [compact, compact.slice(0, 4) + '-' + compact.slice(4)] : [schoolId];
  return User.scope('withPassword').findOne({ where: { school_id: { [Op.in]: forms } } });
}

module.exports = {
  findForLogin,
  findById: (id) => User.findByPk(id),
  create: (data) => User.create(data),
  list: () => User.findAll({ order: [['user_id', 'ASC']] }),
  setRole: (user, role) => user.update({ role }),
};

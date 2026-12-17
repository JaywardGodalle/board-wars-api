const { User } = require('../models');

function findDemoUser(schoolId) {
  return User.findOne({
    where: { school_id: schoolId },
    attributes: ['user_id', 'role'],
  });
}

module.exports = { findDemoUser };

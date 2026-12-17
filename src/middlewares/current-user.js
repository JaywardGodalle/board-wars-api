const { findDemoUser } = require('../repositories/user.repository');

async function currentUser(req, res, next) {
  const schoolId = req.get('X-Demo-User');
  if (process.env.NODE_ENV !== 'production' && schoolId && /^\d{4}-?\d{4}$/.test(schoolId)) {
    req.user = await findDemoUser(schoolId.replace('-', ''));
  }
  next();
}

module.exports = currentUser;

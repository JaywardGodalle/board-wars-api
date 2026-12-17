// Production bootstrap. This command never runs demo seeders.
const { User, sequelize } = require('../src/models');
const env = require('../src/config/env');
const users = require('../src/repositories/user.repository');
const { hash } = require('../src/security/password');

async function createAdmin() {
  const schoolId = process.env.ADMIN_SCHOOL_ID?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!schoolId || !password) {
    if (env.nodeEnv === 'production') throw new Error('Set ADMIN_SCHOOL_ID and ADMIN_PASSWORD for production.');
    console.log('Administrator bootstrap skipped because its settings are missing.');
    return;
  }
  if (!/^(?:\d{4}-?\d{4})$/.test(schoolId)) {
    throw new Error('ADMIN_SCHOOL_ID must be eight digits, optionally separated by a hyphen.');
  }
  if (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('ADMIN_PASSWORD must have at least 12 characters and at most 72 UTF-8 bytes.');
  }

  const compact = schoolId.replace('-', '');
  const canonical = compact.slice(0, 4) + '-' + compact.slice(4);
  const existing = await users.findForLogin(canonical);
  const [account, created] = existing ? [existing, false] : await User.findOrCreate({
    where: { school_id: canonical },
    defaults: {
      full_name: 'Board Wars Administrator',
      email: `${compact}@admin.invalid`,
      role: 'ADMIN',
      password_hash: await hash(password),
    },
  });
  if (account.role !== 'ADMIN') {
    throw new Error('ADMIN_SCHOOL_ID belongs to an existing account without the ADMIN role.');
  }
  console.log(created ? 'Created the configured administrator.' : 'The configured administrator already exists.');
}

createAdmin()
  .catch((error) => {
    // Database errors may contain statement parameters.
    console.error(error.name === 'Error' ? error.message : 'Administrator bootstrap failed.');
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());

'use strict';

const fixtures = [
  ['20990005', 'Second Demo Host', 'other-host@test.test', 'HOST'],
  ['20990006', 'Free Demo Player', 'free-player@test.test', 'PLAYER'],
];

module.exports = {
  async up(queryInterface) {
    for (const bind of fixtures) {
      await queryInterface.sequelize.query(
        `INSERT INTO users (school_id, full_name, email, role, created_at, updated_at)
         VALUES ($1, $2, $3, $4, NOW(), NOW()) ON CONFLICT (email) DO NOTHING`,
        { bind }
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query('DELETE FROM users WHERE email = ANY($1)', {
      bind: [fixtures.map(([, , email]) => email)],
    });
  },
};

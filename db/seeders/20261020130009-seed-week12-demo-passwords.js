'use strict';

const bcrypt = require('bcryptjs');
const password = 'BoardWarsLocal12';
const demoIds = ['20990001', '20990002', '20990003', '20990004', '20990005', '20990006'];
const adminEmail = 'board-wars-admin@test.test';

module.exports = {
  async up(queryInterface) {
    if (process.env.NODE_ENV === 'production') return;
    const db = queryInterface.sequelize;
    const hash = await bcrypt.hash(password, 10);
    await db.transaction(async (transaction) => {
      await db.query(
        `UPDATE users SET password_hash = $1
         WHERE school_id = ANY($2) AND email LIKE '%@test.test' AND password_hash IS NULL`,
        { bind: [hash, demoIds], transaction }
      );
      await db.query(
        `INSERT INTO users (school_id, full_name, email, role, password_hash, created_at, updated_at)
         VALUES ('20990007', 'Board Wars Demo Admin', $1, 'ADMIN', $2, NOW(), NOW()) ON CONFLICT DO NOTHING`,
        { bind: [adminEmail, hash], transaction }
      );
    });
  },

  async down(queryInterface) {
    if (process.env.NODE_ENV === 'production') return;
    const db = queryInterface.sequelize;
    await db.transaction(async (transaction) => {
      const users = await db.query(
        "SELECT user_id, email, password_hash FROM users WHERE ((school_id = ANY($1) AND email LIKE '%@test.test') OR (school_id = '20990007' AND email = $2)) AND password_hash IS NOT NULL FOR UPDATE",
        { bind: [demoIds, adminEmail], type: db.QueryTypes.SELECT, transaction }
      );
      for (const user of users) {
        if (await bcrypt.compare(password, user.password_hash)) {
          const sql = user.email === adminEmail ? 'DELETE FROM users WHERE user_id = $1'
            : 'UPDATE users SET password_hash = NULL WHERE user_id = $1';
          await db.query(sql, { bind: [user.user_id], transaction });
        }
      }
    });
  },
};

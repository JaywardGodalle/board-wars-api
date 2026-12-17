'use strict';

module.exports = {
  up(queryInterface, { STRING }) {
    const db = queryInterface.sequelize;
    return db.transaction(async (transaction) => {
      await queryInterface.addColumn('users', 'password_hash', { type: STRING(60), allowNull: true }, { transaction });
      // Preserve legacy undashed seed IDs while enforcing uniqueness across both formats.
      await db.query(
        "CREATE UNIQUE INDEX users_school_id_normalized_unique ON users ((replace(school_id, '-', '')))",
        { transaction }
      );
    });
  },

  down(queryInterface) {
    const db = queryInterface.sequelize;
    return db.transaction(async (transaction) => {
      await db.query('DROP INDEX users_school_id_normalized_unique', { transaction });
      await queryInterface.removeColumn('users', 'password_hash', { transaction });
    });
  },
};

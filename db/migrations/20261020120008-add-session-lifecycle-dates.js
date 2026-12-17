'use strict';

module.exports = {
  async up(queryInterface, { DATE }) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      for (const field of ['started_at', 'ended_at']) {
        await queryInterface.addColumn('sessions', field, { type: DATE, allowNull: true }, { transaction });
      }
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      for (const field of ['ended_at', 'started_at']) {
        await queryInterface.removeColumn('sessions', field, { transaction });
      }
    });
  },
};

'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      for (const column of ['subject', 'grade_level', 'cover']) {
        await queryInterface.addColumn('question_sets', column, { type: Sequelize.STRING }, { transaction });
      }
      await queryInterface.addColumn('questions', 'type', {
        type: Sequelize.STRING(20), allowNull: false, defaultValue: 'multiple_choice',
      }, { transaction });
      await queryInterface.addColumn('questions', 'time_limit_sec', {
        type: Sequelize.INTEGER, allowNull: false, defaultValue: 20,
      }, { transaction });
      await queryInterface.sequelize.query(
        `UPDATE questions AS question SET type = 'true_false'
         WHERE (SELECT array_agg(lower(choice_text) ORDER BY lower(choice_text))
                FROM choices WHERE question_id = question.question_id) = ARRAY['false', 'true']`,
        { transaction },
      );
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      for (const column of ['type', 'time_limit_sec']) {
        await queryInterface.removeColumn('questions', column, { transaction });
      }
      for (const column of ['subject', 'grade_level', 'cover']) {
        await queryInterface.removeColumn('question_sets', column, { transaction });
      }
    });
  },
};

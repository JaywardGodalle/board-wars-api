'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      const add = (table, column, definition) => queryInterface.addColumn(table, column, definition, { transaction });
      const counter = { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 };
      await add('sessions', 'current_position', Sequelize.INTEGER);
      await add('sessions', 'question_started_at', Sequelize.DATE);
      await add('sessions', 'winner_team', Sequelize.STRING(1));
      await add('session_players', 'team', Sequelize.STRING(1));
      await add('session_players', 'row_position', Sequelize.INTEGER);
      await add('session_players', 'column_position', Sequelize.INTEGER);
      await add('session_players', 'correct_answers', counter);
      await add('session_players', 'wrong_answers', counter);
      await add('session_players', 'movement_available', { type: Sequelize.BOOLEAN, defaultValue: false, allowNull: false });
      await add('session_players', 'finished_at', Sequelize.DATE);
      await add('answers', 'elapsed_ms', Sequelize.INTEGER);
      await add('answers', 'points_awarded', counter);
      await add('answers', 'late', { type: Sequelize.BOOLEAN, defaultValue: false, allowNull: false });
      await queryInterface.sequelize.query(
        `UPDATE session_players AS player
            SET correct_answers = tally.correct, wrong_answers = tally.wrong
           FROM (SELECT session_player_id, count(*) FILTER (WHERE is_correct) AS correct,
                        count(*) FILTER (WHERE NOT is_correct) AS wrong
                   FROM answers GROUP BY session_player_id) AS tally
          WHERE player.session_player_id = tally.session_player_id`,
        { transaction },
      );
      // Week 11 could start a session before rounds existed. Give a running
      // legacy session its initial round and board without changing its start date.
      await queryInterface.sequelize.query(
        `UPDATE sessions AS session SET current_position = 1, question_started_at = now()
          WHERE status = 'playing' AND EXISTS (
            SELECT 1 FROM questions WHERE question_set_id = session.question_set_id
          )`,
        { transaction },
      );
      await queryInterface.sequelize.query(
        `WITH seats AS (
           SELECT player.session_player_id,
                  row_number() OVER (PARTITION BY player.session_id ORDER BY random()) - 1 AS slot
             FROM session_players AS player JOIN sessions AS session USING (session_id)
            WHERE session.status = 'playing'
         )
         UPDATE session_players AS player
            SET team = CASE WHEN slot % 2 = 0 THEN 'A' ELSE 'B' END,
                row_position = CASE WHEN slot % 2 = 0 THEN 1 ELSE 15 END,
                column_position = 1 + slot / 2
           FROM seats WHERE player.session_player_id = seats.session_player_id`,
        { transaction },
      );
      await queryInterface.addConstraint('session_players', {
        fields: ['session_id', 'row_position', 'column_position'],
        type: 'unique', name: 'session_players_board_tile_unique', transaction,
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.removeConstraint('session_players', 'session_players_board_tile_unique', { transaction });
      const columns = {
        answers: ['elapsed_ms', 'points_awarded', 'late'],
        session_players: ['team', 'row_position', 'column_position', 'correct_answers',
          'wrong_answers', 'movement_available', 'finished_at'],
        sessions: ['current_position', 'question_started_at', 'winner_team'],
      };
      for (const [table, names] of Object.entries(columns)) {
        for (const column of names) await queryInterface.removeColumn(table, column, { transaction });
      }
    });
  },
};

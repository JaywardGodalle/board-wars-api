module.exports = {
  answers_player_question_unique: { code: 'ANSWER_ALREADY_SUBMITTED', message: 'This question already has an answer.' },
  session_players_board_tile_unique: { code: 'ILLEGAL_MOVE', message: 'That tile is occupied.' },
  users_email_key: { code: 'EMAIL_TAKEN', message: 'This email is already registered.' },
  users_school_id_normalized_unique: { code: 'SCHOOL_ID_TAKEN', message: 'This school ID is already registered.' },
  session_players_session_nickname_unique: {
    code: 'NICKNAME_TAKEN',
    message: 'This nickname is in use in this session.',
  },
  session_players_session_user_unique: {
    code: 'SEAT_ALREADY_TAKEN',
    message: 'This account already has a seat.',
  },
  sessions_question_set_id_fkey: {
    code: 'QUESTION_SET_IN_USE',
    message: 'This question set is used by a session.',
  },
};

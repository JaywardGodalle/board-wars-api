function publicCode(value) {
  return /^BW\d{4}$/.test(value) ? String(100000 + Number(value.slice(2))) : value;
}

function sessionJson(session) {
  const { session_code, status, question_set_id, started_at, ended_at } = session;
  return { code: publicCode(session_code), status, question_set_id, started_at, ended_at,
    current_position: session.current_position ?? null, question_started_at: session.question_started_at ?? null,
    winner_team: session.winner_team ?? null };
}

function playerJson(player) {
  const { session_player_id: player_id, nickname, score, completed } = player;
  return { player_id, nickname, score, completed };
}

module.exports = { publicCode, sessionJson, playerJson };

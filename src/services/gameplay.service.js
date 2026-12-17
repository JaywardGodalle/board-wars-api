const { sequelize } = require('../models');
const games = require('../repositories/gameplay.repository');
const players = require('../repositories/player.repository');
const sessionsRepo = require('../repositories/session.repository');
const sessions = require('./session.service');
const { problem } = require('../errors/app-error');
const { sessionJson } = require('../views/session');
const { size, legalMoves, pointsFor } = require('./board-rules');

function requirePlaying(session) {
  if (session.status !== 'playing') {
    throw problem(409, session.status === 'ended' ? 'SESSION_ENDED' : 'SESSION_NOT_RUNNING', 'The game is not running.');
  }
}

async function seatFor(session, user, transaction) {
  const seat = await players.findSeat(session.session_id, user.user_id, transaction);
  if (!seat) throw problem(403, 'NOT_SEATED', 'Join this session before playing.');
  return seat;
}

async function round(session, transaction) {
  const ids = (await games.orderedQuestions(session.question_set_id, transaction)).map((row) => row.question_id);
  const id = ids[session.current_position - 1];
  if (!session.question_started_at || id === undefined) {
    throw problem(409, 'NO_CURRENT_QUESTION', 'This session has no current question.');
  }
  return { ids, id };
}

const positionOf = (seat) => seat.row_position == null ? null : {
  row: seat.row_position, column: seat.column_position,
};

function ownSeat(seat, running) {
  return {
    position: positionOf(seat), team: seat.team, finished: seat.finished_at != null,
    correct_answers: seat.correct_answers, wrong_answers: seat.wrong_answers,
    score: seat.score, completed: seat.completed,
    movement_available: running && seat.movement_available,
  };
}

function withSession(code, operation) {
  return sequelize.transaction(async (transaction) => operation(await sessions.find(code, transaction), transaction));
}

function currentQuestion(code, user) {
  return withSession(code, async (session, transaction) => {
    requirePlaying(session);
    await seatFor(session, user, transaction);
    const { id } = await round(session, transaction);
    const question = await games.loadQuestion(id, transaction);
    return {
      question_id: id, position: session.current_position, text: question.question_text,
      type: question.type, time_limit_sec: question.time_limit_sec,
      question_started_at: session.question_started_at,
      question_expires_at: new Date(session.question_started_at.getTime() + question.time_limit_sec * 1000),
      choices: question.choices.map(({ choice_id, choice_text }, choice_index) => ({ choice_id, choice_index, text: choice_text })),
    };
  });
}

function answer(code, user, input, submittedAt = new Date()) {
  return withSession(code, async (session, transaction) => {
    requirePlaying(session);
    const seat = await seatFor(session, user, transaction);
    const { id, ids } = await round(session, transaction);
    if (input.question_id !== id) {
      throw problem(409, 'QUESTION_NOT_CURRENT', 'Answer only the current question.');
    }
    if (seat.finished_at) throw problem(409, 'PLAYER_FINISHED', 'Your pawn has already finished.');
    if (submittedAt < session.question_started_at) {
      throw problem(409, 'QUESTION_NOT_CURRENT', 'The round had not started when the answer arrived.');
    }
    const question = await games.loadQuestion(id, transaction);
    const choice = input.choice_id !== undefined
      ? question.choices.find((row) => row.choice_id === input.choice_id)
      : question.choices[input.choice_index];
    if (!choice) throw problem(400, 'INVALID_CHOICE', 'Select a choice belonging to the current question.');

    const elapsedMs = Math.min(submittedAt - session.question_started_at, 2147483647);
    const late = elapsedMs > question.time_limit_sec * 1000;
    const correct = !late && choice.is_correct;
    const points = pointsFor(question, choice.is_correct, elapsedMs);
    const saved = await games.createAnswer({
      session_player_id: seat.session_player_id, question_id: id, choice_id: choice.choice_id,
      is_correct: correct, answered_at: submittedAt, elapsed_ms: elapsedMs, points_awarded: points, late,
    }, transaction);

    const canMove = correct && legalMoves(seat, await players.list(session.session_id, transaction)).size > 0;
    const completed = seat.completed || (!late && session.current_position === ids.length &&
      await games.countTimelyAnswers(seat.session_player_id, ids, transaction) === ids.length);
    await seat.increment(correct ? { correct_answers: 1, score: points } : { wrong_answers: 1 }, { transaction });
    await seat.update({ movement_available: canMove, completed }, { transaction });
    await seat.reload({ transaction });
    return {
      answer_id: saved.answer_id, question_id: id, choice_id: choice.choice_id,
      correct, late, elapsed_ms: elapsedMs, points,
      ...ownSeat(seat, true),
    };
  });
}

function move(code, user, direction) {
  return withSession(code, async (session, transaction) => {
    requirePlaying(session);
    const seat = await seatFor(session, user, transaction);
    if (!seat.movement_available || seat.finished_at) {
      throw problem(409, 'MOVE_NOT_AVAILABLE', 'A correct answer in this round is required to move.');
    }
    const seats = await players.list(session.session_id, transaction);
    const position = legalMoves(seat, seats).get(direction);
    if (!position) throw problem(409, 'ILLEGAL_MOVE', 'Move to an unoccupied adjacent tile on the board.');

    const reachedGoal = position.row === (seat.team === 'A' ? size : 1);
    const now = new Date();
    await seat.update({
      row_position: position.row, column_position: position.column,
      movement_available: false, finished_at: reachedGoal ? now : null,
      completed: seat.completed || reachedGoal,
    }, { transaction });

    if (reachedGoal &&
      seats.filter((other) => other.team === seat.team && other.finished_at).length === size - 1) {
      await games.clearMoves(session.session_id, transaction);
      await sessionsRepo.update(session, { status: 'ended', ended_at: now, winner_team: seat.team }, transaction);
    }
    return { ...ownSeat(seat, session.status === 'playing'), session: sessionJson(session) };
  });
}

function state(code, user) {
  return withSession(code, async (session, transaction) => {
    const seat = await seatFor(session, user, transaction);
    const seats = await players.list(session.session_id, transaction);
    const running = session.status === 'playing';
    const moves = running && seat.movement_available ? legalMoves(seat, seats) : new Map();
    return {
      ...sessionJson(session), board_size: size,
      you: { ...ownSeat(seat, running), movement_available: moves.size > 0, legal_directions: [...moves.keys()] },
      occupied: seats.map(positionOf).filter(Boolean)
        .sort((a, b) => a.row - b.row || a.column - b.column),
    };
  });
}

function compareBoardRank(a, b) {
  return (a.finished_at?.getTime() ?? Infinity) - (b.finished_at?.getTime() ?? Infinity) ||
    b.correct_answers - a.correct_answers || a.wrong_answers - b.wrong_answers;
}

function leaderboard(code, user, limit = 10) {
  return withSession(code, async (session, transaction) => {
    if (session.host_id !== user.user_id && user.role !== 'ADMIN') await seatFor(session, user, transaction);
    if (session.status !== 'ended') {
      throw problem(409, 'SESSION_NOT_ENDED', 'The Board Wars leaderboard is available after the game ends.');
    }
    const sorted = (await players.list(session.session_id, transaction))
      .sort((a, b) => compareBoardRank(a, b) || a.nickname.localeCompare(b.nickname));
    let rank = 0;
    const rows = sorted.slice(0, limit).map((seat, index) => {
      if (index === 0 || compareBoardRank(seat, sorted[index - 1]) !== 0) rank = index + 1;
      const { team, finished, completed, correct_answers, wrong_answers, score } = ownSeat(seat, false);
      return { nickname: seat.nickname, team, finished, completed, correct_answers, wrong_answers, score,
        finished_at: seat.finished_at, rank };
    });
    return { status: session.status, winner_team: session.winner_team, players: rows };
  });
}

module.exports = { currentQuestion, answer, move, state, leaderboard, pointsFor };

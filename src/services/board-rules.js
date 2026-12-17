const { randomInt } = require('node:crypto');

const size = 15;
const directions = {
  up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1],
  up_left: [-1, -1], up_right: [-1, 1], down_left: [1, -1], down_right: [1, 1],
};

function startingSeats(seats) {
  const shuffled = [...seats];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.map((seat, slot) => {
    const team = slot % 2 === 0 ? 'A' : 'B';
    return { seat, team, row_position: team === 'A' ? 1 : size, column_position: Math.floor(slot / 2) + 1 };
  });
}

function legalMoves(seat, seats) {
  const occupied = new Set(seats.map((pawn) => `${pawn.row_position},${pawn.column_position}`));
  const moves = new Map();
  for (const [direction, [dr, dc]] of Object.entries(directions)) {
    const row = seat.row_position + dr;
    const column = seat.column_position + dc;
    if (row >= 1 && row <= size && column >= 1 && column <= size && !occupied.has(`${row},${column}`)) {
      moves.set(direction, { row, column });
    }
  }
  return moves;
}

function pointsFor(question, isCorrect, elapsedMs) {
  const limit = question.time_limit_sec * 1000;
  return isCorrect && elapsedMs <= limit
    ? Math.round(question.points * (1 - elapsedMs / (2 * limit))) : 0;
}

module.exports = { size, directions, startingSeats, legalMoves, pointsFor };

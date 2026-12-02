import { InvalidBoardError } from './types/errors';
import { findWinner } from './findWinner';
import { BOARD_SIZE, Board, Player } from './types/board';

/** Players take turns, so neither can ever be more than this many pieces ahead. */
const MAX_PIECE_DIFFERENCE = 1;

const VALID_CELLS: readonly unknown[] = [Player.X, Player.O, null];

/**
 * Checks that a board is well formed and could come from a real game:
 * 1. it is BOARD_SIZE x BOARD_SIZE and every cell is Player.X, Player.O or null
 * 2. the piece counts differ by at most 1
 * 3. at most one player has won
 * 4. the winner, if any, is not behind on pieces
 * Throws InvalidBoardError on the first rule that fails.
 */
export function validateBoard(board: Board): void {
  checkShape(board);

  const xCount = countPieces(board, Player.X);
  const oCount = countPieces(board, Player.O);
  checkPieceCounts(xCount, oCount);

  const win = findWinner(board);
  if (win) {
    checkWinnerMovedLast(win.player, xCount, oCount);
  }
}

/** Boards built in code bypass the file parser, so their shape and cells are checked here. */
function checkShape(board: Board): void {
  if (!Array.isArray(board) || board.length !== BOARD_SIZE) {
    throw new InvalidBoardError(`A board must have ${BOARD_SIZE} rows.`);
  }
  board.forEach((row, rowIndex) => {
    if (!Array.isArray(row) || row.length !== BOARD_SIZE) {
      throw new InvalidBoardError(`Row ${rowIndex} must have ${BOARD_SIZE} cells.`);
    }
    row.forEach((cell, columnIndex) => {
      if (!VALID_CELLS.includes(cell)) {
        throw new InvalidBoardError(
          `Invalid cell ${JSON.stringify(cell)} at row ${rowIndex}, column ${columnIndex}. ` +
            'Use Player.X, Player.O or null.',
        );
      }
    });
  });
}

function checkPieceCounts(xCount: number, oCount: number): void {
  // Either player may move first, so X may be one ahead of O or O one ahead of X.
  if (Math.abs(xCount - oCount) > MAX_PIECE_DIFFERENCE) {
    throw new InvalidBoardError(
      `Impossible piece counts: X has ${xCount} and O has ${oCount}. ` +
        `Players take turns, so the counts can differ by at most ${MAX_PIECE_DIFFERENCE}.`,
    );
  }
}

/** The winning move ends the game, so the winner moved last and cannot have fewer pieces. */
function checkWinnerMovedLast(winner: Player, xCount: number, oCount: number): void {
  const winnerCount = winner === Player.X ? xCount : oCount;
  const loserCount = winner === Player.X ? oCount : xCount;
  if (winnerCount < loserCount) {
    throw new InvalidBoardError(
      `${winner} has won but has fewer pieces (${winnerCount}) than the other player ` +
        `(${loserCount}). The winning move ends the game, so the winner moved last.`,
    );
  }
}

function countPieces(board: Board, player: Player): number {
  return board.flat().filter((cell) => cell === player).length;
}

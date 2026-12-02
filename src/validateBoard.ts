import { InvalidBoardError } from './errors';
import { Board, Player } from './types';

/** Players take turns, so neither can ever be more than this many pieces ahead. */
const MAX_PIECE_DIFFERENCE = 1;

/**
 * Checks that a board could come from a real game.
 * Throws InvalidBoardError if it could not.
 */
export function validateBoard(board: Board): void {
  const xCount = countPieces(board, Player.X);
  const oCount = countPieces(board, Player.O);

  // Either player may move first, so X may be one ahead of O or O one ahead of X.
  if (Math.abs(xCount - oCount) > MAX_PIECE_DIFFERENCE) {
    throw new InvalidBoardError(
      `Impossible piece counts: X has ${xCount} and O has ${oCount}. ` +
        `Players take turns, so the counts can differ by at most ${MAX_PIECE_DIFFERENCE}.`,
    );
  }
}

function countPieces(board: Board, player: Player): number {
  return board.flat().filter((cell) => cell === player).length;
}

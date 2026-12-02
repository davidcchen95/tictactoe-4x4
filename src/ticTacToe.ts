import { findWinner } from './findWinner';
import { Board, Player } from './types';
import { validateBoard } from './validateBoard';

/**
 * Evaluates 4x4 boards. Methods keep no state; each takes the board to evaluate.
 * Every method first checks the board with validateBoard and throws InvalidBoardError
 * if it is malformed or could not come from a real game.
 */
export class TicTacToe {
  /** Returns the player holding a winning shape, or null if nobody has won. */
  public checkWinner(board: Board): Player | null {
    validateBoard(board);
    return findWinner(board);
  }

  /** Returns true if at least one cell is empty. */
  public anyMovesLeft(board: Board): boolean {
    validateBoard(board);
    return hasEmptyCell(board);
  }

  /** Returns true if a player has won or the board is full. */
  public isGameOver(board: Board): boolean {
    validateBoard(board);
    return findWinner(board) !== null || !hasEmptyCell(board);
  }
}

function hasEmptyCell(board: Board): boolean {
  return board.some((row) => row.some((cell) => cell === null));
}

import { describeWin, findWinner } from './findWinner';
import { logInfo } from './utils/logger';
import { Board, Player } from './types/board';
import { validateBoard } from './validateBoard';

/**
 * Evaluates BOARD_SIZE x BOARD_SIZE boards. Methods keep no state; each takes the board to evaluate.
 * Every method first checks the board with validateBoard and throws InvalidBoardError
 * if it is malformed or could not come from a real game.
 * Every method logs its result to the console with logInfo, so the class can be used
 * directly from a terminal without extra printing.
 */
export class TicTacToe {
  /** Returns the player holding a winning shape, or null if nobody has won. */
  public checkWinner(board: Board): Player | null {
    validateBoard(board);
    const win = findWinner(board);
    logInfo(`checkWinner: ${win ? describeWin(win) : 'no winner'}`);
    return win?.player ?? null;
  }

  /**
   * Returns true if at least one cell is empty.
   *
   * This only checks for free cells. It does not mean the game can continue: a board where
   * a player has already won can still have empty cells, and this returns true for it.
   * Use isGameOver to decide whether another move may be played.
   */
  public anyMovesLeft(board: Board): boolean {
    validateBoard(board);
    const emptyCells = countEmptyCells(board);
    const movesLeft = emptyCells > 0;
    logInfo(`anyMovesLeft: ${movesLeft} (${emptyCells} empty ${pluralCells(emptyCells)})`);
    return movesLeft;
  }

  /** Returns true if a player has won or the board is full. */
  public isGameOver(board: Board): boolean {
    validateBoard(board);
    const win = findWinner(board);
    const emptyCells = countEmptyCells(board);
    const gameOver = win !== null || emptyCells === 0;

    let reason: string;
    if (win) {
      reason = describeWin(win);
    } else if (emptyCells === 0) {
      reason = 'board is full with no winner';
    } else {
      reason = `no winner, ${emptyCells} empty ${pluralCells(emptyCells)}`;
    }
    logInfo(`isGameOver: ${gameOver} (${reason})`);
    return gameOver;
  }
}

function countEmptyCells(board: Board): number {
  return board.flat().filter((cell) => cell === null).length;
}

function pluralCells(count: number): string {
  return count === 1 ? 'cell' : 'cells';
}

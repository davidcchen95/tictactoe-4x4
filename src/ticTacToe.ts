import { describeWin } from './findWinner';
import { Board, Player } from './types/board';
import { Logger } from './types/logger';
import { consoleLogger } from './utils/logger';
import { validateBoard } from './validateBoard';

/**
 * Evaluates BOARD_SIZE x BOARD_SIZE boards. Methods keep no state; each takes the board to
 * evaluate.
 *
 * Every method checks the board once with validateBoard, which throws InvalidBoardError if
 * it is malformed or could not come from a real game, and answers from the summary it
 * returns.
 *
 * Every method sends a one-line description of its result to the logger. The default
 * logs to the console, so the class works straight from a terminal. Pass silentLogger
 * (or your own Logger) to change that.
 */
export class TicTacToe {
  constructor(private readonly logger: Logger = consoleLogger) {}

  /** Returns the player holding a winning shape, or null if nobody has won. */
  public checkWinner(board: Board): Player | null {
    const { win } = validateBoard(board);
    this.logger.info(`checkWinner: ${win ? describeWin(win) : 'no winner'}`);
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
    const { emptyCells } = validateBoard(board);
    const movesLeft = emptyCells > 0;
    this.logger.info(`anyMovesLeft: ${movesLeft} (${emptyCells} empty ${pluralCells(emptyCells)})`);
    return movesLeft;
  }

  /** Returns true if a player has won or the board is full. */
  public isGameOver(board: Board): boolean {
    const { win, emptyCells } = validateBoard(board);
    const gameOver = win !== null || emptyCells === 0;

    let reason: string;
    if (win) {
      reason = describeWin(win);
    } else if (emptyCells === 0) {
      reason = 'board is full with no winner';
    } else {
      reason = `no winner, ${emptyCells} empty ${pluralCells(emptyCells)}`;
    }
    this.logger.info(`isGameOver: ${gameOver} (${reason})`);
    return gameOver;
  }
}

function pluralCells(count: number): string {
  return count === 1 ? 'cell' : 'cells';
}

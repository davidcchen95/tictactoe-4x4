import { logError } from './utils/logger';
import { parseBoard, readBoardFile } from './utils/parseBoard';
import { TicTacToe } from './ticTacToe';
import { Board, Player } from './types/board';

/**
 * Reads, validates and evaluates a board file, and returns the winner (or null).
 * Any failure (unreadable file, invalid format, impossible board, two winners) is logged
 * and then rethrown, so callers can still decide how to handle it.
 */
export function analyze(filePath: string): Player | null {
  return analyzeBoard(`Could not analyze ${filePath}`, () => readBoardFile(filePath));
}

/**
 * Same as analyze, but for board text typed directly, such as the CELL_COUNT characters
 * given with --board on the command line.
 */
export function analyzeText(boardText: string): Player | null {
  return analyzeBoard(`Could not analyze board "${boardText}"`, () => parseBoard(boardText));
}

function analyzeBoard(errorContext: string, loadBoard: () => Board): Player | null {
  try {
    return new TicTacToe().checkWinner(loadBoard());
  } catch (error) {
    logError(errorContext, error);
    throw error;
  }
}

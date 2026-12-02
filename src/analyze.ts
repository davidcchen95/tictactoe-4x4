import { logError } from './logger';
import { readBoardFile } from './parseBoard';
import { TicTacToe } from './ticTacToe';
import { Player } from './types';

/**
 * Reads, validates and evaluates a board file, and returns the winner (or null).
 * Any failure (unreadable file, invalid format, impossible board, two winners) is logged
 * and then rethrown, so callers can still decide how to handle it.
 */
export function analyze(filePath: string): Player | null {
  try {
    const board = readBoardFile(filePath);
    return new TicTacToe().checkWinner(board);
  } catch (error) {
    logError(`Could not analyze ${filePath}`, error);
    throw error;
  }
}

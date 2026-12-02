import { Win } from './winCondition';

/** What validateBoard learns about a valid board, so callers do not have to scan it again. */
export interface BoardSummary {
  /** The winner and every shape they hold, or null if nobody has won. */
  win: Win | null;
  xCount: number;
  oCount: number;
  emptyCells: number;
}

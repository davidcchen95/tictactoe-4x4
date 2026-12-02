/** Number of rows, and of cells in each row. */
export const BOARD_SIZE = 4;

/** A player and the symbol that marks their cells in a board file. */
export enum Player {
  X = 'X',
  O = 'O',
}

/** One cell of the board: the player who holds it, or null when it is empty. */
export type Cell = Player | null;

/** A 4x4 board, indexed as board[row][column] with rows from top to bottom. */
export type Board = Cell[][];

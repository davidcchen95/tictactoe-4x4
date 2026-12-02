/** Number of rows, and of cells in each row. Change this to play on an NxN board. */
export const BOARD_SIZE = 4;

/** Number of cells on the board: BOARD_SIZE x BOARD_SIZE. */
export const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;

/** A player and the symbol that marks their cells in a board file. */
export enum Player {
  X = 'X',
  O = 'O',
}

/** One cell of the board: the player who holds it, or null when it is empty. */
export type Cell = Player | null;

/** A BOARD_SIZE x BOARD_SIZE board, indexed as board[row][column] with rows from top to bottom. */
export type Board = Cell[][];

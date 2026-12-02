/** Where TicTacToe sends a one-line description of each result. */
export interface Logger {
  info(message: string): void;
}

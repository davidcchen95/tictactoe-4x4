/** Thrown when a board cannot be read or could not come from a real game. */
export class InvalidBoardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidBoardError';
  }
}

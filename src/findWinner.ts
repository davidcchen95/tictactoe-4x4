import { InvalidBoardError } from './errors';
import { Board, Player } from './types';
import { WIN_CONDITIONS, WinCondition } from './winConditions';

/** A player together with every winning shape they hold. */
interface PlayerWins {
  player: Player;
  shapes: WinCondition[];
}

/**
 * Returns the player holding a winning shape, or null if nobody has won.
 * Throws InvalidBoardError if both players hold a winning shape.
 * Assumes the board is 4x4; validateBoard checks that.
 */
export function findWinner(board: Board): Player | null {
  // Check every shape for every player instead of stopping at the first win, so a board
  // where both players have won is reported as invalid rather than silently accepted.
  const playersWithWins = Object.values(Player)
    .map((player) => ({ player, shapes: winningShapesFor(board, player) }))
    .filter(({ shapes }) => shapes.length > 0);

  if (playersWithWins.length > 1) {
    throw new InvalidBoardError(
      `Both players hold a winning shape (${playersWithWins.map(describeWins).join('; ')}). ` +
        'A real game ends at the first win.',
    );
  }
  return playersWithWins[0]?.player ?? null;
}

function winningShapesFor(board: Board, player: Player): WinCondition[] {
  return WIN_CONDITIONS.filter((condition) =>
    condition.cells.every(({ row, column }) => board[row][column] === player),
  );
}

function describeWins({ player, shapes }: PlayerWins): string {
  return `${player}: ${shapes.map((shape) => shape.label).join(', ')}`;
}

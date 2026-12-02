import { InvalidBoardError } from './errors';
import { Board, Player } from './types';
import { Position, WIN_CONDITIONS, WinCondition } from './winConditions';

/** A player together with every winning shape they hold. */
export interface Win {
  player: Player;
  shapes: WinCondition[];
}

/**
 * Returns the winning player and every shape they hold, or null if nobody has won.
 * Throws InvalidBoardError if both players hold a winning shape.
 * Assumes the board is 4x4; validateBoard checks that.
 */
export function findWinner(board: Board): Win | null {
  // Check every shape for every player instead of stopping at the first win, so a board
  // where both players have won is reported as invalid rather than silently accepted.
  const playersWithWins = Object.values(Player)
    .map((player) => ({ player, shapes: winningShapesFor(board, player) }))
    .filter(({ shapes }) => shapes.length > 0);

  if (playersWithWins.length > 1) {
    throw new InvalidBoardError(
      `Both players hold a winning shape (${playersWithWins.map(describePlayerShapes).join('; ')}). ` +
        'A real game ends at the first win.',
    );
  }
  return playersWithWins[0] ?? null;
}

/**
 * Describes a win by each shape's kind and its cells as 0-based (row,column) positions,
 * e.g. "X has won with horizontal (0,0) (0,1) (0,2) (0,3)".
 */
export function describeWin({ player, shapes }: Win): string {
  return `${player} has won with ${describeShapes(shapes)}`;
}

function winningShapesFor(board: Board, player: Player): WinCondition[] {
  return WIN_CONDITIONS.filter((condition) =>
    condition.cells.every(({ row, column }) => board[row][column] === player),
  );
}

/** e.g. "X with horizontal (0,0) (0,1) (0,2) (0,3)", for the two-winners error. */
function describePlayerShapes({ player, shapes }: Win): string {
  return `${player} with ${describeShapes(shapes)}`;
}

/** Lists shapes as "kind cells", separated by ", " when there are several. */
function describeShapes(shapes: WinCondition[]): string {
  return shapes
    .map((shape) => `${shape.kind} ${shape.cells.map(formatPosition).join(' ')}`)
    .join(', ');
}

function formatPosition({ row, column }: Position): string {
  return `(${row},${column})`;
}

import { describe, expect, it } from 'vitest';
import { InvalidBoardError } from '../src/types/errors';
import { parseBoard } from '../src/utils/parseBoard';
import { Board, Player } from '../src/types/board';
import { WinKind } from '../src/types/winCondition';
import { validateBoard } from '../src/validateBoard';

/** Builds a board from 4 row strings, using the board file format. */
function board(...rows: string[]) {
  return parseBoard(rows.join('\n'));
}

describe('validateBoard piece-count invariant', () => {
  it.each([
    ['an empty board', board('____', '____', '____', '____')],
    ['equal counts', board('XO__', 'OX__', '____', '____')],
    ['X one ahead (X moved first)', board('XOX_', '____', '____', '____')],
    ['O one ahead (O moved first)', board('OXO_', '____', '____', '____')],
    ['a full board with 8 of each', board('XOXO', 'XOXO', 'OXOX', 'OXOX')],
  ])('accepts %s', (_description, validBoard) => {
    expect(() => validateBoard(validBoard)).not.toThrow();
  });

  it.each([
    ['X two ahead', board('XX__', '____', '____', '____'), 2, 0],
    ['O two ahead', board('OOO_', 'X___', '____', '____'), 1, 3],
    ['a full board of one player', board('XXXX', 'XXXX', 'XXXX', 'XXXX'), 16, 0],
  ])('rejects %s', (_description, impossibleBoard, xCount, oCount) => {
    expect(() => validateBoard(impossibleBoard)).toThrow(InvalidBoardError);
    expect(() => validateBoard(impossibleBoard)).toThrow(
      `X has ${xCount} and O has ${oCount}`,
    );
  });
});

describe('validateBoard winner-moved-last rule', () => {
  it.each([
    ['X won one piece ahead (X moved first)', board('XXXX', 'OOO_', '____', '____')],
    ['X won with equal counts (O moved first)', board('XXXX', 'OOO_', 'O___', '____')],
    ['O won one piece ahead (O moved first)', board('OOOO', 'XXX_', '____', '____')],
  ])('accepts %s', (_description, validBoard) => {
    expect(() => validateBoard(validBoard)).not.toThrow();
  });

  it.each([
    // X holds the top row with 4 pieces; O has 5 and no winning shape.
    ['X won but is one piece behind', board('XXXX', 'OOO_', 'O_O_', '____'), 'X has won'],
    // O holds the top-left 2x2 box with 4 pieces; X has 5 and no winning shape.
    ['O won but is one piece behind', board('OO__', 'OOX_', 'XXX_', 'X___'), 'O has won'],
  ])('rejects %s', (_description, impossibleBoard, expectedMessage) => {
    expect(() => validateBoard(impossibleBoard)).toThrow(InvalidBoardError);
    expect(() => validateBoard(impossibleBoard)).toThrow(expectedMessage);
  });
});

describe('validateBoard shape check for boards built in code', () => {
  const emptyRow = () => [null, null, null, null];

  it.each([
    ['3 rows', [emptyRow(), emptyRow(), emptyRow()], 'must have 4 rows'],
    ['a row of 5 cells', [emptyRow(), [...emptyRow(), null], emptyRow(), emptyRow()], 'Row 1 must have 4 cells'],
    ['an unknown cell value', [emptyRow(), emptyRow(), [null, null, 'Z', null], emptyRow()], 'Invalid cell "Z" at row 2, column 2'],
    ['an empty string instead of null', [emptyRow(), emptyRow(), emptyRow(), ['', null, null, null]], 'Invalid cell "" at row 3, column 0'],
  ])('rejects %s', (_description, malformedBoard, expectedMessage) => {
    expect(() => validateBoard(malformedBoard as Board)).toThrow(expectedMessage);
  });
});

describe('validateBoard summary', () => {
  it('returns the piece counts, empty cells and no winner for a board in progress', () => {
    expect(validateBoard(board('XO__', 'X___', 'O___', '____'))).toEqual({
      win: null,
      xCount: 2,
      oCount: 2,
      emptyCells: 12,
    });
  });

  it('returns the winner and their shapes', () => {
    const summary = validateBoard(board('XXXX', 'OOO_', '____', '____'));
    expect(summary.win?.player).toBe(Player.X);
    expect(summary.win?.shapes.map((shape) => shape.kind)).toEqual([WinKind.Horizontal]);
    expect([summary.xCount, summary.oCount, summary.emptyCells]).toEqual([4, 3, 9]);
  });
});

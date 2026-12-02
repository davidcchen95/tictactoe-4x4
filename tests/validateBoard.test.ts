import { describe, expect, it } from 'vitest';
import { InvalidBoardError } from '../src/errors';
import { parseBoard } from '../src/parseBoard';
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

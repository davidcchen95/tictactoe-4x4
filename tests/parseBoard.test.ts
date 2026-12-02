import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseBoard, readBoardFile } from '../src/parseBoard';
import { Board, Player } from '../src/types';

const EXAMPLES_DIR = join(__dirname, '..', 'examples');

const { X, O } = Player;

/** X holds the top row; O has 3 pieces. */
const X_TOP_ROW_GRID = ['XXXX', 'OO__', 'O___', '____'].join('\n');
const X_TOP_ROW_SINGLE_LINE = 'XXXXOO__O_______';
const X_TOP_ROW_BOARD: Board = [
  [X, X, X, X],
  [O, O, null, null],
  [O, null, null, null],
  [null, null, null, null],
];

describe('parseBoard with valid boards', () => {
  it('maps X, O and _ to the right cell in a 4x4 grid', () => {
    expect(parseBoard(X_TOP_ROW_GRID)).toEqual(X_TOP_ROW_BOARD);
  });

  it('reads a single-line board row by row from the top left', () => {
    expect(parseBoard(X_TOP_ROW_SINGLE_LINE)).toEqual(X_TOP_ROW_BOARD);
  });

  it('keeps cells in place when rows differ (no transposing)', () => {
    // Every row and column is different, so a mix-up of rows and columns would show.
    const text = ['X___', '_O__', '__X_', 'O__O'].join('\n');
    expect(parseBoard(text)).toEqual([
      [X, null, null, null],
      [null, O, null, null],
      [null, null, X, null],
      [O, null, null, O],
    ]);
  });

  it.each([
    ['a trailing newline', `${X_TOP_ROW_GRID}\n`],
    ['CRLF line endings', `${X_TOP_ROW_GRID.replaceAll('\n', '\r\n')}\r\n`],
    ['a byte order mark', `${String.fromCharCode(0xfeff)}${X_TOP_ROW_GRID}`],
    ['a single line with CRLF', `${X_TOP_ROW_SINGLE_LINE}\r\n`],
  ])('accepts %s', (_description, text) => {
    expect(parseBoard(text)).toEqual(X_TOP_ROW_BOARD);
  });
});

describe('readBoardFile', () => {
  const exampleFiles = readdirSync(EXAMPLES_DIR).filter((name) => name.endsWith('.txt'));

  it.each(exampleFiles)('loads examples/%s', (fileName) => {
    expect(() => readBoardFile(join(EXAMPLES_DIR, fileName))).not.toThrow();
  });

  it('reads the grid and single-line example files as the same board', () => {
    expect(readBoardFile(join(EXAMPLES_DIR, 'x-top-row-single-line.txt'))).toEqual(
      readBoardFile(join(EXAMPLES_DIR, 'x-top-row.txt')),
    );
  });
});

import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, MockInstance, vi } from 'vitest';
import { analyze, analyzeText } from '../src/analyze';
import { InvalidBoardError } from '../src/types/errors';
import { Player } from '../src/types/board';

const EXAMPLES_DIR = join(__dirname, '..', 'examples');
const FIXTURES_DIR = join(__dirname, 'fixtures');

let consoleError: MockInstance<typeof console.error>;
let consoleInfo: MockInstance<typeof console.info>;

beforeEach(() => {
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  // checkWinner logs its result; silence it so test output stays clean.
  consoleInfo = vi.spyOn(console, 'info').mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
  consoleInfo.mockRestore();
});

describe('analyze', () => {
  it.each([
    ['x-top-row.txt', Player.X],
    ['x-top-row-single-line.txt', Player.X],
    ['o-box.txt', Player.O],
    ['draw.txt', null],
    ['empty.txt', null],
  ])('returns the winner of examples/%s without logging', (fileName, expectedWinner) => {
    expect(analyze(join(EXAMPLES_DIR, fileName))).toBe(expectedWinner);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('logs and rethrows when both players have won', () => {
    const filePath = join(FIXTURES_DIR, 'two-winners.txt');
    expect(() => analyze(filePath)).toThrow(InvalidBoardError);
    expect(consoleError).toHaveBeenCalledOnce();
    expect(consoleError.mock.calls[0][0]).toMatch(
      /^\[.+\] ERROR Could not analyze .*two-winners\.txt: InvalidBoardError: Both players hold a winning shape/,
    );
  });

  it('logs and rethrows when the file does not exist', () => {
    expect(() => analyze(join(FIXTURES_DIR, 'missing.txt'))).toThrow(/ENOENT/);
    expect(consoleError).toHaveBeenCalledOnce();
  });
});

describe('analyzeText', () => {
  it.each([
    ['XXXXOO__O_______', Player.X],
    ['xxxxoo__o_______', Player.X],
    ['_oo__oo_x___xx_x', Player.O],
    ['________________', null],
  ])('returns the winner of "%s"', (boardText, expectedWinner) => {
    expect(analyzeText(boardText)).toBe(expectedWinner);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('logs the typed board text and rethrows when it is invalid', () => {
    expect(() => analyzeText('XXXXOO__O______')).toThrow(InvalidBoardError);
    expect(consoleError).toHaveBeenCalledOnce();
    expect(consoleError.mock.calls[0][0]).toContain(
      'ERROR Could not analyze board "XXXXOO__O______": InvalidBoardError: A single-line board needs 16 characters but has 15.',
    );
  });
});

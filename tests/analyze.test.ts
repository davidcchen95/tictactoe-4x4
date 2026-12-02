import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, MockInstance, vi } from 'vitest';
import { analyze } from '../src/analyze';
import { InvalidBoardError } from '../src/errors';
import { Player } from '../src/types';

const EXAMPLES_DIR = join(__dirname, '..', 'examples');
const FIXTURES_DIR = join(__dirname, 'fixtures');

describe('analyze', () => {
  let consoleError: MockInstance<typeof console.error>;

  beforeEach(() => {
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleError.mockRestore();
  });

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

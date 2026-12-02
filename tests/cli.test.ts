import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, MockInstance, vi } from 'vitest';
import { main, USAGE } from '../src/cli';

const X_TOP_ROW_FILE = join(__dirname, '..', 'examples', 'x-top-row.txt');

let consoleError: MockInstance<typeof console.error>;
let consoleInfo: MockInstance<typeof console.info>;

beforeEach(() => {
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  consoleInfo = vi.spyOn(console, 'info').mockImplementation(() => {});
});

afterEach(() => {
  consoleError.mockRestore();
  consoleInfo.mockRestore();
});

describe('main', () => {
  it.each([
    ['a board file', [X_TOP_ROW_FILE]],
    ['--board with 16 characters', ['--board', 'XXXXOO__O_______']],
    ['--board in lowercase', ['--board', 'xxxxoo__o_______']],
  ])('reports the winner for %s and exits with 0', (_description, args) => {
    expect(main(args)).toBe(0);
    expect(consoleInfo.mock.calls[0][0]).toContain('checkWinner: X has won');
    expect(consoleError).not.toHaveBeenCalled();
  });

  it.each([
    ['no arguments', []],
    ['--board without a board', ['--board']],
    ['--board with extra arguments', ['--board', 'XXXXOO__O_______', 'extra']],
    ['two file names', ['a.txt', 'b.txt']],
  ])('prints usage and exits with 1 for %s', (_description, args) => {
    expect(main(args)).toBe(1);
    expect(consoleError).toHaveBeenCalledWith(USAGE);
  });

  it('exits with 1 after logging when the typed board is invalid', () => {
    expect(main(['--board', 'XXXX'])).toBe(1);
    expect(consoleError).toHaveBeenCalledOnce();
    expect(consoleError.mock.calls[0][0]).toContain('needs 16 characters but has 4');
  });
});

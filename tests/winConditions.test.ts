import { describe, expect, it } from 'vitest';
import { BOARD_SIZE } from '../src/types/board';
import { Position, WinKind } from '../src/types/winCondition';
import { WIN_CONDITIONS } from '../src/winConditions';

/** A stable text key for a set of cells, independent of their order. */
function cellSetKey(cells: Position[]): string {
  return cells
    .map(({ row, column }) => `${row},${column}`)
    .sort()
    .join(' ');
}

function conditionsOfKind(kind: WinKind) {
  return WIN_CONDITIONS.filter((condition) => condition.kind === kind);
}

describe('WIN_CONDITIONS', () => {
  it.each([
    [WinKind.Horizontal, 4],
    [WinKind.Vertical, 4],
    [WinKind.Diagonal, 2],
    [WinKind.Corners, 1],
    [WinKind.Box, 9],
  ])('has the right number of %s shapes', (kind, expectedCount) => {
    expect(conditionsOfKind(kind)).toHaveLength(expectedCount);
  });

  it('has 20 distinct shapes in total', () => {
    const uniqueShapes = new Set(WIN_CONDITIONS.map((condition) => cellSetKey(condition.cells)));
    expect(WIN_CONDITIONS).toHaveLength(20);
    expect(uniqueShapes.size).toBe(20);
  });

  it('gives every shape 4 distinct cells on the board', () => {
    const isOnBoard = (index: number) => index >= 0 && index < BOARD_SIZE;
    for (const condition of WIN_CONDITIONS) {
      expect(new Set(cellSetKey(condition.cells).split(' ')).size, cellSetKey(condition.cells)).toBe(4);
      for (const { row, column } of condition.cells) {
        expect(isOnBoard(row) && isOnBoard(column), cellSetKey(condition.cells)).toBe(true);
      }
    }
  });

  it('uses the two full-length diagonals', () => {
    expect(conditionsOfKind(WinKind.Diagonal).map((condition) => cellSetKey(condition.cells))).toEqual([
      '0,0 1,1 2,2 3,3',
      '0,3 1,2 2,1 3,0',
    ]);
  });

  it('uses the four corner cells', () => {
    expect(cellSetKey(conditionsOfKind(WinKind.Corners)[0].cells)).toBe('0,0 0,3 3,0 3,3');
  });

  it('makes every box a 2x2 square of adjacent cells', () => {
    for (const box of conditionsOfKind(WinKind.Box)) {
      const rows = new Set(box.cells.map((cell) => cell.row));
      const columns = new Set(box.cells.map((cell) => cell.column));
      const [top, bottom] = [...rows].sort();
      const [left, right] = [...columns].sort();
      expect(bottom - top).toBe(1);
      expect(right - left).toBe(1);
    }
  });
});

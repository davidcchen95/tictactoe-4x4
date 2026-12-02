import { BOARD_SIZE } from './types';

const LAST_INDEX = BOARD_SIZE - 1;
const BOX_SIZE = 2;

/** The kinds of shape that win the game. */
export enum WinKind {
  Horizontal = 'horizontal',
  Vertical = 'vertical',
  Diagonal = 'diagonal',
  Corners = 'corners',
  Box = 'box',
}

/** A cell location on the board, counted from 0 at the top left. */
export interface Position {
  row: number;
  column: number;
}

/** One winning shape: a player who holds every one of its cells wins. */
export interface WinCondition {
  kind: WinKind;
  cells: Position[];
}

/**
 * Every winning shape on the board: 4 rows, 4 columns, 2 diagonals,
 * the 4 corners and 9 2x2 boxes (20 in total).
 */
export const WIN_CONDITIONS: readonly WinCondition[] = [
  ...horizontalLines(),
  ...verticalLines(),
  ...diagonals(),
  ...boxes(),
  fourCorners(),
];

function horizontalLines(): WinCondition[] {
  return indexes(BOARD_SIZE).map((row) => ({
    kind: WinKind.Horizontal,
    cells: indexes(BOARD_SIZE).map((column) => ({ row, column })),
  }));
}

function verticalLines(): WinCondition[] {
  return indexes(BOARD_SIZE).map((column) => ({
    kind: WinKind.Vertical,
    cells: indexes(BOARD_SIZE).map((row) => ({ row, column })),
  }));
}

function diagonals(): WinCondition[] {
  return [
    {
      kind: WinKind.Diagonal,
      cells: indexes(BOARD_SIZE).map((i) => ({ row: i, column: i })),
    },
    {
      kind: WinKind.Diagonal,
      cells: indexes(BOARD_SIZE).map((i) => ({ row: i, column: LAST_INDEX - i })),
    },
  ];
}

function fourCorners(): WinCondition {
  return {
    kind: WinKind.Corners,
    cells: [
      { row: 0, column: 0 },
      { row: 0, column: LAST_INDEX },
      { row: LAST_INDEX, column: 0 },
      { row: LAST_INDEX, column: LAST_INDEX },
    ],
  };
}

/** Every 2x2 square of adjacent cells. */
function boxes(): WinCondition[] {
  const boxStarts = indexes(BOARD_SIZE - BOX_SIZE + 1);
  function cellsForBox(startRow: number, startColumn: number) {
    return indexes(BOX_SIZE).flatMap((rowOffset) =>
      indexes(BOX_SIZE).map((columnOffset) => ({
        row: startRow + rowOffset,
        column: startColumn + columnOffset,
      })),
    );
  }
  return boxStarts.flatMap((startRow) =>
    boxStarts.map((startColumn) => ({
      kind: WinKind.Box,
      cells: cellsForBox(startRow, startColumn),
    })),
  );
}

/** Returns [0, 1, ..., count - 1]. */
function indexes(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i);
}

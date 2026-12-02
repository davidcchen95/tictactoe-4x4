import { readFileSync } from 'node:fs';
import { InvalidBoardError } from '../types/errors';
import { BOARD_SIZE, Board, CELL_COUNT, Cell, Player } from '../types/board';

export const EMPTY_SYMBOL = '_';
const BYTE_ORDER_MARK = String.fromCharCode(0xfeff);

/**
 * Reads a board file from disk and parses it. See README.md for the file format.
 * Game rules are checked by validateBoard, which every TicTacToe method runs.
 */
export function readBoardFile(filePath: string): Board {
  return parseBoard(readFileSync(filePath, 'utf8'));
}

/**
 * Parses board text where each cell is X, O or _ (empty), in either case, in one of two layouts:
 * - a grid: BOARD_SIZE lines of BOARD_SIZE characters
 * - a single line of CELL_COUNT (BOARD_SIZE x BOARD_SIZE) characters, read row by row
 *   from the top left
 * Throws InvalidBoardError if the text does not match either layout.
 * This checks the format only; validateBoard checks the board could come from a real game.
 */
export function parseBoard(text: string): Board {
  // Windows editors may save a byte order mark at the start; it is not part of the board.
  const withoutBom = text.startsWith(BYTE_ORDER_MARK) ? text.slice(1) : text;
  const withoutFinalNewline = withoutBom.replace(/\r?\n$/, '');
  if (withoutFinalNewline === '') {
    throw new InvalidBoardError('The board is empty.');
  }
  const lines = withoutFinalNewline.split(/\r?\n/);
  const rows = lines.length === 1 ? splitSingleLine(lines[0]) : lines;

  if (rows.length !== BOARD_SIZE) {
    throw new InvalidBoardError(`Expected ${BOARD_SIZE} rows but found ${rows.length}.`);
  }
  return rows.map((row, rowIndex) => parseRow(row, rowIndex));
}

/** Splits a single-line board into rows of BOARD_SIZE characters. */
function splitSingleLine(line: string): string[] {
  if (line.length !== CELL_COUNT) {
    throw new InvalidBoardError(
      `A single-line board needs ${CELL_COUNT} characters but has ${line.length}.`,
    );
  }
  const rows: string[] = [];
  for (let start = 0; start < CELL_COUNT; start += BOARD_SIZE) {
    rows.push(line.slice(start, start + BOARD_SIZE));
  }
  return rows;
}

function parseRow(row: string, rowIndex: number): Cell[] {
  if (row.length !== BOARD_SIZE) {
    throw new InvalidBoardError(
      `Row ${rowIndex} has ${row.length} characters, expected ${BOARD_SIZE}.`,
    );
  }
  return [...row].map((symbol, columnIndex) => parseCell(symbol, rowIndex, columnIndex));
}

/**
 * Input is case-insensitive: each character is uppercased before matching, so x and o work.
 * This is done per cell rather than on the whole text, so error messages show the character
 * as typed and the row lengths cannot change (some characters, like ß, uppercase to two).
 */
function parseCell(symbol: string, rowIndex: number, columnIndex: number): Cell {
  switch (symbol.toUpperCase()) {
    case Player.X:
      return Player.X;
    case Player.O:
      return Player.O;
    case EMPTY_SYMBOL:
      return null;
    default:
      throw new InvalidBoardError(
        `Invalid character "${symbol}" at row ${rowIndex}, column ${columnIndex}. ` +
          `Use X, O or ${EMPTY_SYMBOL}.`,
      );
  }
}

import { describe, expect, it } from 'vitest';
import { InvalidBoardError } from '../src/errors';
import { parseBoard } from '../src/parseBoard';
import { TicTacToe } from '../src/ticTacToe';
import { Board, Player } from '../src/types';

/** Builds a board from 4 row strings, using the board file format. */
function board(...rows: string[]) {
  return parseBoard(rows.join('\n'));
}

const game = new TicTacToe();

/** Full board where no shape is held by one player: rows and columns alternate in pairs. */
const DRAW = board('XXOO', 'OOXX', 'XXOO', 'OOXX');

describe('TicTacToe.checkWinner', () => {
  it.each([
    ['a row', board('____', 'XXXX', 'OO__', 'O___'), Player.X],
    ['a column', board('__O_', 'X_O_', 'X_O_', 'X_O_'), Player.O],
    ['the diagonal from top left', board('XO__', 'OX__', '__X_', 'O__X'), Player.X],
    ['the diagonal from top right', board('X__O', 'X_O_', '_O__', 'OX__'), Player.O],
    ['all four corners', board('X__X', '_OO_', '_O__', 'X__X'), Player.X],
    ['a 2x2 box in the middle', board('X___', '_OO_', '_OO_', 'XX_X'), Player.O],
  ])('finds a win by %s', (_shape, winningBoard, expectedWinner) => {
    expect(game.checkWinner(winningBoard)).toBe(expectedWinner);
  });

  it.each([
    ['an empty board', board('____', '____', '____', '____')],
    ['three of a row with the fourth cell empty', board('XXX_', 'OO__', 'O___', '____')],
    ['three of a box with the fourth cell taken by the other player', board('XX__', 'XO__', 'O___', '____')],
    ['a full board with no shape held by one player', DRAW],
  ])('returns null for %s', (_description, noWinnerBoard) => {
    expect(game.checkWinner(noWinnerBoard)).toBeNull();
  });

  it('returns the single winner when they hold several shapes at once', () => {
    // X holds row 1, the top-left 2x2 box and the diagonal from top left (8 X, 7 O).
    const manyShapes = board('XXXX', 'XXOO', 'OOXO', '_OOX');
    expect(game.checkWinner(manyShapes)).toBe(Player.X);
  });

  it('throws when both players hold a winning shape, naming each shape', () => {
    const bothWin = board('XXXX', 'OOOO', '____', '____');
    expect(() => game.checkWinner(bothWin)).toThrow(InvalidBoardError);
    expect(() => game.checkWinner(bothWin)).toThrow('X: row 1; O: row 2');
  });

  it('throws when both players win with different kinds of shape', () => {
    // X holds the corners, O holds the middle 2x2 box.
    const bothWin = board('X__X', '_OO_', '_OO_', 'X__X');
    expect(() => game.checkWinner(bothWin)).toThrow(
      'X: all four corners; O: 2x2 box at row 2, column 2',
    );
  });
});

describe('TicTacToe methods validate the board first', () => {
  const methods = [
    ['checkWinner', (b: Board) => game.checkWinner(b)],
    ['anyMovesLeft', (b: Board) => game.anyMovesLeft(b)],
    ['isGameOver', (b: Board) => game.isGameOver(b)],
  ] as const;

  const impossibleCounts = board('XXX_', '____', '____', '____');
  const tooFewRows = [[null, null, null, null]] as Board;

  it.each(methods)('%s rejects impossible piece counts', (_name, method) => {
    expect(() => method(impossibleCounts)).toThrow('Impossible piece counts');
  });

  it.each(methods)('%s rejects a board built in code with the wrong shape', (_name, method) => {
    expect(() => method(tooFewRows)).toThrow(InvalidBoardError);
  });
});

describe('TicTacToe.anyMovesLeft', () => {
  it('is false for a full board', () => {
    expect(game.anyMovesLeft(DRAW)).toBe(false);
  });

  it('is true when only the last cell is empty', () => {
    expect(game.anyMovesLeft(board('XXOO', 'OOXX', 'XXOO', 'OOX_'))).toBe(true);
  });
});

describe('TicTacToe.isGameOver', () => {
  it.each([
    [true, 'a player has won with moves left', board('XXXX', 'OOO_', '____', '____')],
    [true, 'the board is full with no winner', DRAW],
    [false, 'nobody has won and moves are left', board('XO__', '____', '____', '____')],
  ])('is %s when %s', (expected, _description, gameBoard) => {
    expect(game.isGameOver(gameBoard)).toBe(expected);
  });
});

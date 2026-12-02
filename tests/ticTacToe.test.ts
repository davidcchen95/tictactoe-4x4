import { afterEach, beforeEach, describe, expect, it, MockInstance, vi } from 'vitest';
import { InvalidBoardError } from '../src/types/errors';
import { parseBoard } from '../src/utils/parseBoard';
import { TicTacToe } from '../src/ticTacToe';
import { Board, Player } from '../src/types/board';

/** Builds a board from 4 row strings, using the board file format. */
function board(...rows: string[]) {
  return parseBoard(rows.join('\n'));
}

const game = new TicTacToe();

// Every method logs its result; capture the logs so test output stays clean and the
// logging tests below can check them.
let consoleInfo: MockInstance<typeof console.info>;
beforeEach(() => {
  consoleInfo = vi.spyOn(console, 'info').mockImplementation(() => {});
});
afterEach(() => {
  consoleInfo.mockRestore();
});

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
    // X holds the top row, the top-left 2x2 box and the diagonal from top left (8 X, 7 O).
    const manyShapes = board('XXXX', 'XXOO', 'OOXO', '_OOX');
    expect(game.checkWinner(manyShapes)).toBe(Player.X);
  });

  it('throws when both players hold a winning shape, naming each shape', () => {
    const bothWin = board('XXXX', 'OOOO', '____', '____');
    expect(() => game.checkWinner(bothWin)).toThrow(InvalidBoardError);
    expect(() => game.checkWinner(bothWin)).toThrow('X with horizontal (0,0) (0,1) (0,2) (0,3); O with horizontal (1,0) (1,1) (1,2) (1,3)');
  });

  it('throws when both players win with different kinds of shape', () => {
    // X holds the corners, O holds the middle 2x2 box.
    const bothWin = board('X__X', '_OO_', '_OO_', 'X__X');
    expect(() => game.checkWinner(bothWin)).toThrow(
      'X with corners (0,0) (0,3) (3,0) (3,3); O with box (1,1) (1,2) (2,1) (2,2)',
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

describe('TicTacToe info logging', () => {
  /** Calls a method and returns the single line it logged. */
  function loggedLine(call: () => unknown): string {
    call();
    expect(consoleInfo).toHaveBeenCalledOnce();
    return consoleInfo.mock.calls[0][0];
  }

  /** The part of a log line after "[timestamp] INFO ". */
  function messageOf(line: string): string {
    return line.replace(/^\[[^\]]+\] INFO /, '');
  }

  const xWonWithMovesLeft = board('XXXX', 'OOO_', '____', '____');
  const xTopRow = 'horizontal (0,0) (0,1) (0,2) (0,3)';
  const inProgress = board('XO__', '____', '____', '____');

  it.each([
    ['checkWinner with a winner', () => game.checkWinner(xWonWithMovesLeft), `checkWinner: X has won with ${xTopRow}`],
    ['checkWinner without a winner', () => game.checkWinner(DRAW), 'checkWinner: no winner'],
    ['anyMovesLeft with free cells', () => game.anyMovesLeft(xWonWithMovesLeft), 'anyMovesLeft: true (9 empty cells)'],
    ['anyMovesLeft on a full board', () => game.anyMovesLeft(DRAW), 'anyMovesLeft: false (0 empty cells)'],
    ['isGameOver after a win', () => game.isGameOver(xWonWithMovesLeft), `isGameOver: true (X has won with ${xTopRow})`],
    ['isGameOver on a draw', () => game.isGameOver(DRAW), 'isGameOver: true (board is full with no winner)'],
    ['isGameOver mid-game', () => game.isGameOver(inProgress), 'isGameOver: false (no winner, 14 empty cells)'],
  ])('logs one timestamped INFO line for %s', (_description, call, expectedMessage) => {
    const line = loggedLine(call);
    expect(line).toMatch(/^\[\d{4}-\d{2}-\d{2}T[\d:.]+Z\] INFO /);
    expect(messageOf(line)).toBe(expectedMessage);
  });

  it('lists the cells of every winning shape, in WIN_CONDITIONS order', () => {
    // X holds the top row, the diagonal from top left and the top-left 2x2 box.
    const manyShapes = board('XXXX', 'XXOO', 'OOXO', '_OOX');
    expect(messageOf(loggedLine(() => game.checkWinner(manyShapes)))).toBe(
      'checkWinner: X has won with ' +
        'horizontal (0,0) (0,1) (0,2) (0,3), ' +
        'diagonal (0,0) (1,1) (2,2) (3,3), ' +
        'box (0,0) (0,1) (1,0) (1,1)',
    );
  });

  it('lists the four corner cells for a corners win', () => {
    const cornersWin = board('X__X', '_OO_', '_O__', 'X__X');
    expect(messageOf(loggedLine(() => game.checkWinner(cornersWin)))).toBe(
      'checkWinner: X has won with corners (0,0) (0,3) (3,0) (3,3)',
    );
  });

  it('uses the singular for one empty cell', () => {
    expect(loggedLine(() => game.anyMovesLeft(board('XXOO', 'OOXX', 'XXOO', 'OOX_')))).toContain(
      '(1 empty cell)',
    );
  });

  it('logs nothing when the board is invalid', () => {
    expect(() => game.checkWinner(board('XXX_', '____', '____', '____'))).toThrow(InvalidBoardError);
    expect(consoleInfo).not.toHaveBeenCalled();
  });
});

# 4x4 Tic-Tac-Toe Evaluator

A TypeScript evaluator for a 4x4 Tic-Tac-Toe / Connect Four board. Given a board, it
reports the winner (if any), whether any moves are left, and whether the game is over.
There is no UI. The project is only about the win conditions.

## Running

Requires Node.js 18 or later.

```sh
npm install
npm start -- examples/x-top-row.txt         # read the board from a file
npm start -- --board xxxxoo__o_______       # or type the 16 characters directly
```

```
[2026-12-02T09:26:44.268Z] INFO checkWinner: X has won with horizontal (0,0) (0,1) (0,2) (0,3)
```

`npm start` compiles the TypeScript to `dist/` and runs it. Give it either:

- **a board file** as the only argument, or
- **`--board` followed by 16 characters**, read row by row from the top left (the
  single-line layout below).

Letters can be upper or lower case. Example boards are in `examples/`: wins for X and O, a
draw, an empty board, and the same board in both layouts. A missing or extra argument
prints the usage. A missing file or an invalid board logs an error. Both exit with code 1.

## Testing

```sh
npm test           # run the unit tests (Vitest)
npm run typecheck  # type-check the source and the tests
```

Tests live in `tests/`. Boards that are meant to be invalid are kept in `tests/fixtures/`,
so every file in `examples/` stays a valid board.

## Project layout

```
src/
  index.ts, cli.ts     command line entry point and argument handling
  analyze.ts           file or text -> winner, with error logging
  ticTacToe.ts         TicTacToe class: checkWinner, anyMovesLeft, isGameOver
  findWinner.ts        scans every win shape for both players
  validateBoard.ts     board shape and game-rule checks
  winConditions.ts     WIN_CONDITIONS: the 20 winning shapes
  types/               board.ts (Player, Cell, Board), winCondition.ts, errors.ts
  utils/               parseBoard.ts (text -> Board), logger.ts
```

## Win conditions

A player wins by holding all four cells of these shapes:

| Condition | Count | Cells |
|---|---|---|
| Horizontal (4 in a row) | 4 | any full row |
| Vertical (4 in a column) | 4 | any full column |
| Diagonal | 2 | the two corner-to-corner diagonals |
| All four corners | 1 | `(0,0)`, `(0,3)`, `(3,0)`, `(3,3)` |
| 2x2 box | 9 | any 2x2 square of adjacent cells |

That gives 20 winning shapes in total. Positions are `(row, column)`, counted from 0 at the
top left.

**All row and column numbers count from 0, everywhere:** in the code, in log lines and in
error messages. Row 0 is the top row.

The shapes are defined once, in `src/winConditions.ts`, as the `WIN_CONDITIONS` list. Each
entry has:

- a `kind`: `WinKind.Horizontal`, `Vertical`, `Diagonal`, `Corners` or `Box`
- the 4 `cells` it covers

Shapes have no separate name field. Logs and errors identify a shape by its kind and its
cells, so there is only one numbering to read.

The list is built from `BOARD_SIZE` rather than typed out by hand. Adding a new kind of win
means adding one more function to the list, and the win check will not need to change.

## Inputs

### Board file

The program reads the board from a plain text file, or from the `--board` argument (see
Running). Each character is one cell:

| Character | Meaning |
|---|---|
| `X` | X holds the cell |
| `O` | O holds the cell |
| `_` | empty cell |

The file can use either of two layouts. Both examples below are the same board, where X
has the top row.

**4x4 grid:** 4 lines, one per row from top to bottom, each with 4 cells from left to right.

```
XXXX
OO__
O___
____
```

**Single line:** 16 characters on one line, read row by row from the top left. The first 4
characters are the top row, the next 4 the second row, and so on.

```
XXXXOO__O_______
```

File rules:

- **Grid layout:** exactly 4 rows of exactly 4 characters.
- **Single-line layout:** exactly 16 characters. A file with only one line is always read
  as a single-line board.
- **One trailing newline** at the end of the file is allowed in either layout. An empty
  file is an error.
- **Empty cells are written as `_`.** An underscore is visible in any editor and is not
  stripped like a trailing space would be, so every row has a fixed width.
- **Letters are case-insensitive.** `x` and `o` are read as `X` and `O`. Each character is
  uppercased as it is read, and error messages show the character as it was typed.
  Anything other than `X`, `O` or `_` (in either case) is an error, including spaces.
- **Line endings** can be LF or CRLF.
- **A UTF-8 byte order mark** at the start of the file (which some Windows editors add) is
  ignored.

### In code

The file is parsed into a `Board`, and the evaluator methods work on that type. This keeps
the win logic separate from the file format, so other input formats can be added later.

Checking is split into two layers:

1. `parseBoard` / `readBoardFile` (`src/utils/parseBoard.ts`) check the text format and build
   the `Board`.
2. `validateBoard` (`src/validateBoard.ts`) checks the board itself: its shape, and that
   it could come from a real game. Every `TicTacToe` method runs it first, so boards
   built in code are checked as well as boards read from files.

The board types live in `src/types/board.ts`:

```ts
enum Player {
  X = 'X',
  O = 'O',
}
type Cell = Player | null; // null = empty
type Board = Cell[][];     // board[row][column], rows top to bottom
```

`Player` is a string enum whose values match the symbols in the board file.

The example file above parses to:

```ts
const board: Board = [
  [Player.X, Player.X, Player.X, Player.X],
  [Player.O, Player.O, null, null],
  [Player.O, null, null, null],
  [null, null, null, null],
];
```

## Outputs

### `TicTacToe` class (`src/ticTacToe.ts`)

Each method takes a `Board`, throws an `InvalidBoardError` if the board is malformed or
impossible, and logs its result as a timestamped `INFO` line.

- **`checkWinner(board): Player | null`**: the player holding a winning shape, or `null`.
  Throws if both players hold one.
- **`anyMovesLeft(board): boolean`**: `true` if any cell is empty. This does not mean the
  game can continue, because a won board can still have empty cells. Use `isGameOver` for
  that.
- **`isGameOver(board): boolean`**: `true` if a player has won or the board is full.

### `analyze(filePath)` and `analyzeText(boardText)` (`src/analyze.ts`)

`analyzeText` works the same way as `analyze`, but takes the board text directly instead
of a file path. The `--board` option uses it.

This is the whole pipeline in one call. It reads and parses the file, then runs
`checkWinner` (which validates the board), and it returns the winner (`Player | null`).

Everything runs inside one `try`/`catch`. Any failure (missing file, bad format or invalid
board) is logged to stderr and then rethrown, so callers still see the error. A log line
looks like:

```
[2026-12-02T09:03:10.786Z] ERROR Could not analyze board.txt: InvalidBoardError: Both players hold a winning shape (X with horizontal (0,0) (0,1) (0,2) (0,3); O with horizontal (1,0) (1,1) (1,2) (1,3)). A real game ends at the first win.
```

### Command line

The argument handling is in `src/cli.ts`. `src/index.ts` only calls it.

- **`npm start -- <file>`** and **`npm start -- --board <16 characters>`** both print
  `checkWinner`'s `INFO` log line (the winner and the winning cells, or `no winner`) and
  exit with 0.
- **If the analysis fails,** the logged error is the only output and the exit code is 1.
- **Wrong arguments** (none, `--board` without a value, or extra values) print the usage
  and exit with 1.
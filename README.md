# Tic-Tac-Toe Evaluator

A TypeScript evaluator for a 4x4 Tic-Tac-Toe / Connect Four board. Given a board, it
reports the winner (if any), whether any moves are left, and whether the game is over.
There is no UI. The project is only about the win conditions. 

--Can be extended to support NxN boards, see Board size (NxN) section--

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
npm run lint       # ESLint with the recommended JS and TypeScript rules
```

Tests live in `tests/`. Boards that are meant to be invalid are kept in `tests/fixtures/`,
so every file in `examples/` stays a valid board. The tests cover the 4x4 board only (see
Board size).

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

## Board size (NxN)

The board size is set in one place: `BOARD_SIZE` in `src/types/board.ts`, which is
currently `4`. `CELL_COUNT` (`BOARD_SIZE x BOARD_SIZE`) sits next to it. The parser, the
board validation, the win shapes and the CLI usage message are all built from these two
values, so changing `BOARD_SIZE` and rebuilding gives an NxN game:

- **Rows, columns and diagonals** need all N cells.
- **The corners** are still the 4 corner cells.
- **Boxes** stay 2x2 (`BOX_SIZE` in `src/winConditions.ts`), so there are (N-1)² of them.
- **A typed `--board`** needs N² characters.

This was checked by hand with `BOARD_SIZE = 5`: 29 win shapes, and wins by row, diagonal,
anti-diagonal, corners and box were all found.

**The unit tests cover the 4x4 case only.** They use 4x4 boards and expect 4x4 shape
counts, so they will fail if `BOARD_SIZE` is changed. The files in `examples/` are also
4x4.

### Changes needed for any board size at runtime

Today the size is fixed when the code is built. To accept boards of any size without
editing `BOARD_SIZE`:

1. **Take the size from the board.**
   - `parseBoard` sets the size from the number of lines, or from the square root of a
     single line's length.
   - `validateBoard` checks the board is square (`board.length` rows of `board.length`
     cells) instead of comparing with `BOARD_SIZE`.
2. **Generate win shapes per size.** Replace the `WIN_CONDITIONS` constant with
   `winConditionsFor(size)`, cached by size. `findWinner` would call it with
   `board.length`.
3. **Remove the global constants.** Then drop `BOARD_SIZE` and `CELL_COUNT`, and make the
   usage message describe "N² characters" in general.
4. **Set a minimum size.** Below 2x2 the shapes stop making sense, because a 1x1 "box"
   and its corners are the same cell. Reject smaller boards in `validateBoard`.
5. **Run the tests on more than one size.** Wrap the size-specific tests in
   `describe.each([4, 5])` with boards generated for each size, and add a 5x5 example
   board.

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
   it could come from a real game. Every `TicTacToe` method runs it once, so boards built
   in code are checked as well as boards read from files. It returns a summary (winner,
   piece counts, empty cells) that the method answers from, so the board is not scanned
   twice.

`TicTacToe` logs each result through a `Logger` passed to its constructor. The default is
the console. Pass `silentLogger` from `src/utils/logger.ts` for no output:

```ts
new TicTacToe();               // logs INFO lines to the console
new TicTacToe(silentLogger);   // no output
```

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

### Command line

The argument handling is in `src/cli.ts`. `src/index.ts` only calls it.

- **`npm start -- <file>`** and **`npm start -- --board <16 characters>`** both print
  `checkWinner`'s `INFO` log line (the winner and the winning cells, or `no winner`) and
  exit with 0.
- **If the analysis fails,** the logged error is the only output and the exit code is 1.
- **Wrong arguments** (none, `--board` without a value, or extra values) print the usage
  and exit with 1.
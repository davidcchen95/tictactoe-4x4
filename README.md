# 4x4 Tic-Tac-Toe Evaluator

A TypeScript evaluator for a 4x4 Tic-Tac-Toe / Connect Four board. Given a board, it
reports the winner (if any), whether any moves are left, and whether the game is over.
There is no UI. The project is only about the win conditions.

## Running

Requires Node.js 18 or later.

```sh
npm install
npm start -- examples/x-top-row.txt
```

```
Winner: X
```

`npm start` compiles the TypeScript to `dist/` and runs it with the board file as its only
argument. Example boards are in `examples/`: wins for X and O, a draw, an empty board, and
the same board in both layouts. Errors such as a missing argument, a missing file or an
invalid board print a message and exit with code 1.

## Testing

```sh
npm test           # run the unit tests (Vitest)
npm run typecheck  # type-check the source and the tests
```

Tests live in `tests/`. Boards that are meant to be invalid are kept in `tests/fixtures/`,
so every file in `examples/` stays a valid board.

## Win conditions

A player wins by holding all four cells of any of these shapes:

| Condition | Count | Cells |
|---|---|---|
| Horizontal (4 in a row) | 4 | any full row |
| Vertical (4 in a column) | 4 | any full column |
| Diagonal | 2 | the two corner-to-corner diagonals |
| All four corners | 1 | `(0,0)`, `(0,3)`, `(3,0)`, `(3,3)` |
| 2x2 box | 9 | any 2x2 square of adjacent cells |

That gives 20 winning shapes in total. Positions are `(row, column)`, counted from 0 at the
top left.

The shapes are defined once, in `src/winConditions.ts`, as the `WIN_CONDITIONS` list. Each
entry has:

- a `kind` (`WinKind.Horizontal`, `Vertical`, `Diagonal`, `Corners` or `Box`)
- a readable `label`, such as `row 1` or `2x2 box at row 2, column 3`
- the 4 `cells` it covers

The list is built from `BOARD_SIZE` rather than typed out by hand. Adding a new kind of win
means adding one more function to the list, and the win check will not need to change.

## Inputs

### Board file

The program reads the board from a plain text file. Each character is one cell:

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
- **Letters are uppercase only.** Anything other than `X`, `O` or `_` is an error,
  including spaces.
- **Line endings** can be LF or CRLF.
- **A UTF-8 byte order mark** at the start of the file (which some Windows editors add) is
  ignored.

### In code

The file is parsed into a `Board`, and the evaluator methods work on that type. This keeps
the win logic separate from the file format, so other input formats can be added later.

Checking is split into two layers:

1. `parseBoard` / `readBoardFile` (`src/parseBoard.ts`) check the text format and build
   the `Board`.
2. `validateBoard` (`src/validateBoard.ts`) checks the board itself: its shape, and that
   it could come from a real game. Every `TicTacToe` method runs it first, so boards
   built in code are checked as well as boards read from files.

The types live in `src/types.ts`:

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

| Method | Returns | Meaning |
|---|---|---|
| `checkWinner(board)` | `Player \| null` | `Player.X` or `Player.O` if they hold a winning shape, or `null` if there is no winner yet |
| `anyMovesLeft(board)` | `boolean` | `true` if at least one cell is empty |
| `isGameOver(board)` | `boolean` | `true` if there is a winner or no moves are left |

The methods keep no state. Each one takes the board it should evaluate. Each one first
runs `validateBoard` and throws an `InvalidBoardError` for any of the invalid boards listed
below.

`checkWinner` checks all 20 shapes for both players instead of stopping at the first win.
One player holding several shapes at once is fine. If both players hold a shape, it throws
an `InvalidBoardError` that names each player's shapes, for example
`Both players hold a winning shape (X: row 1; O: row 2)`.

### `analyze(filePath)` (`src/analyze.ts`)

This is the whole pipeline in one call. It reads and parses the file, then runs
`checkWinner` (which validates the board), and it returns the winner (`Player | null`).

Everything runs inside one `try`/`catch`. Any failure (missing file, bad format, or any
invalid board below) is logged to stderr and then rethrown, so callers
still see the error. A log line looks like:

```
[2026-12-02T09:03:10.786Z] ERROR Could not analyze board.txt: InvalidBoardError: Both players hold a winning shape (X: row 1; O: row 2). A real game ends at the first win.
```

### Command line

`npm start -- <file>` prints `Winner: X`, `Winner: O` or `No winner` and exits with 0. If
`analyze` fails, the logged error is the only output and the exit code is 1.

## Invalid boards

These boards throw an `InvalidBoardError` instead of returning a result:

- The file is empty, or matches neither layout: 4 rows of 4 characters, or one line of 16.
- A cell holds something other than `X`, `O` or `_`.
- The piece counts are impossible: the numbers of `X` and `O` pieces differ by more
  than 1. Players take turns, so one player can be at most one piece ahead.
- Both players hold a winning shape. A real game stops at the first win, so this board
  cannot come from play, and picking one winner would hide the bad input.
- The winner has fewer pieces than the other player. The winning move ends the game, so
  the winner moved last and cannot be behind. For example, if X wins, X has either the
  same number of pieces as O (O moved first) or one more (X moved first).
- A board built in code is not 4 rows of 4 cells, or a cell is not `Player.X`,
  `Player.O` or `null`. Files are already checked by the parser, but `TicTacToe`
  methods can also be called directly.

## Interpretation choices

The prompt leaves some points open. These are the choices made here:

- **"Connect Four" means the win shapes only.** There is no gravity, so a piece can sit in any
  cell, as in Tic-Tac-Toe.
- **"Diagonal" means only the two full-length diagonals.** Shorter diagonals are not wins.
- **Either player may move first.** The prompt does not say who starts, so X may be one
  piece ahead of O, or O one piece ahead of X.

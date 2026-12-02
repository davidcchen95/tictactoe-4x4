# 4x4 Tic-Tac-Toe Evaluator

A TypeScript evaluator for a 4x4 Tic-Tac-Toe / Connect Four board. Given a board, it
reports the winner (if any), whether any moves are left, and whether the game is over.
There is no UI. The project is only about the win conditions.

## Win conditions

A player wins by holding all four cells of any of these shapes:

| Condition | Count | Cells |
|---|---|---|
| Horizontal | 4 | any full row |
| Vertical | 4 | any full column |
| Diagonal | 2 | the two corner-to-corner diagonals |
| All four corners | 1 | `(0,0)`, `(0,3)`, `(3,0)`, `(3,3)` |
| 2x2 box | 9 | any 2x2 square of adjacent cells |

That gives 20 winning shapes in total.

## Inputs

### Board file

The program reads the board from a plain text file. Each of the 4 lines is one row, from
top to bottom, and each character in a line is one cell, from left to right:

| Character | Meaning |
|---|---|
| `X` | X holds the cell |
| `O` | O holds the cell |
| `_` | empty cell |

Example: X has the top row.

```
XXXX
OO__
O___
____
```

File rules:

- **Exactly 4 rows of exactly 4 characters.** A single trailing newline at the end of the
  file is allowed.
- **Empty cells are written as `_`.** An underscore is visible in any editor and is not
  stripped like a trailing space would be, so every row has a fixed width.
- **Letters are uppercase only.** Anything other than `X`, `O` or `_` is an error,
  including spaces.
- **Line endings** can be LF or CRLF.

### In code

The file is parsed into a `Board`, and the evaluator methods work on that type. This keeps
the win logic separate from the file format, so other input formats can be added later.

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

| Method | Returns | Meaning |
|---|---|---|
| `checkWinner(board)` | `Player \| null` | `Player.X` or `Player.O` if they hold a winning shape, or `null` if there is no winner yet |
| `anyMovesLeft(board)` | `boolean` | `true` if at least one cell is empty |
| `isGameOver(board)` | `boolean` | `true` if there is a winner or no moves are left |

The methods keep no state. Each one takes the board it should evaluate.

## Invalid boards

These boards throw an `InvalidBoardError` instead of returning a result:

- The file does not have exactly 4 rows of exactly 4 characters.
- A cell holds something other than `X`, `O` or `_`.
- Both players hold a winning shape. A real game stops at the first win, so this board
  cannot come from play, and picking one winner would hide the bad input.

## Interpretation choices

The prompt leaves some points open. These are the choices made here:

- **"Connect Four" means the win shapes only.** There is no gravity, so a piece can sit in any
  cell, as in Tic-Tac-Toe.
- **"Diagonal" means only the two full-length diagonals.** Shorter diagonals are not wins.
- **Move counts are not checked.** The prompt does not say who moves first, so a board where
  one player has many more pieces than the other is still evaluated. Only the win
  conditions are in scope.

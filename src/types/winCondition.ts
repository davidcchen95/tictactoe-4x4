import { Player } from './board';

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

/** A player together with every winning shape they hold. */
export interface Win {
  player: Player;
  shapes: WinCondition[];
}

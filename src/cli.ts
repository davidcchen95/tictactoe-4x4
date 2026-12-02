import { analyze, analyzeText } from './analyze';
import { CELL_COUNT } from './types/board';

const BOARD_OPTION = '--board';

export const USAGE = [
  'Usage:',
  '  npm start -- <board-file.txt>',
  `  npm start -- ${BOARD_OPTION} <${CELL_COUNT} characters of X, O or _, row by row>`,
].join('\n');

/**
 * Runs the program with the given command-line arguments and returns the exit code.
 * The board comes either from a file or, with --board, straight from the terminal.
 * checkWinner logs the result; analyze and analyzeText log any error.
 */
export function main(args: string[]): number {
  const [first, second, ...extra] = args;

  let run: () => unknown;
  if (first === BOARD_OPTION && second !== undefined && extra.length === 0) {
    run = () => analyzeText(second);
  } else if (first !== undefined && first !== BOARD_OPTION && second === undefined) {
    run = () => analyze(first);
  } else {
    console.error(USAGE);
    return 1;
  }

  try {
    run();
    return 0;
  } catch {
    // analyze() / analyzeText() have already logged the error.
    return 1;
  }
}

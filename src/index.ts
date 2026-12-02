import { InvalidBoardError } from './errors';
import { EMPTY_SYMBOL, readBoardFile } from './parseBoard';
import { Board } from './types';

const USAGE = 'Usage: npm start -- <board-file.txt>';

/** Runs the program with the given command-line arguments and returns the exit code. */
function main(args: string[]): number {
  const [filePath] = args;
  if (!filePath) {
    console.error(USAGE);
    return 1;
  }

  let board: Board;
  try {
    board = readBoardFile(filePath);
  } catch (error) {
    console.error(describeLoadError(error, filePath));
    return 1;
  }

  console.log(`Board loaded from ${filePath}:`);
  console.log(formatBoard(board));
  return 0;
}

function describeLoadError(error: unknown, filePath: string): string {
  if (error instanceof InvalidBoardError) {
    return `Invalid board in ${filePath}: ${error.message}`;
  }
  if (isFileNotFound(error)) {
    return `File not found: ${filePath}`;
  }
  throw error;
}

function isFileNotFound(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'ENOENT';
}

function formatBoard(board: Board): string {
  return board.map((row) => row.map((cell) => cell ?? EMPTY_SYMBOL).join('')).join('\n');
}

process.exitCode = main(process.argv.slice(2));

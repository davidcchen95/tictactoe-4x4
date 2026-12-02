import { analyze } from './analyze';

const USAGE = 'Usage: npm start -- <board-file.txt>';

/** Runs the program with the given command-line arguments and returns the exit code. */
function main(args: string[]): number {
  const [filePath] = args;
  if (!filePath) {
    console.error(USAGE);
    return 1;
  }

  try {
    const winner = analyze(filePath);
    console.log(winner ? `Winner: ${winner}` : 'No winner');
    return 0;
  } catch {
    // analyze() has already logged the error.
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));

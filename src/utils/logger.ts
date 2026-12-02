import { Logger } from '../types/logger';

/** Writes a timestamped info line to stdout, e.g. "[2026-...Z] INFO message". */
export function logInfo(message: string): void {
  console.info(`${timestamp()} INFO ${message}`);
}

/** Writes a timestamped error line to stderr, e.g. "[2026-...Z] ERROR context: Name: message". */
export function logError(context: string, error: unknown): void {
  const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  console.error(`${timestamp()} ERROR ${context}: ${detail}`);
}

/** Writes info messages to the console with logInfo. The default for TicTacToe. */
export const consoleLogger: Logger = { info: logInfo };

/** Discards every message. For using TicTacToe as a library without console output. */
export const silentLogger: Logger = { info: () => {} };

function timestamp(): string {
  return `[${new Date().toISOString()}]`;
}

/** Writes a timestamped error line to stderr, e.g. "[2026-...Z] ERROR context: Name: message". */
export function logError(context: string, error: unknown): void {
  const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  console.error(`[${new Date().toISOString()}] ERROR ${context}: ${detail}`);
}

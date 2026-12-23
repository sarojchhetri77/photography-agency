/**
 * Helpers for the mock data layer. Nothing here talks to a network.
 * BACKEND: delete this module once every service calls the API.
 */

/** Wait like a network request would. Used by simulated writes only. */
export function simulateLatency(min = 400, max = 700): Promise<void> {
  const ms = Math.round(min + Math.random() * (max - min));
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Prefixed, collision-resistant ID. Works outside secure contexts too. */
export function createId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 10)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${random}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

/** Error thrown by simulated writes so the UI can show its error state. */
export class SimulatedRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SimulatedRequestError";
  }
}

/**
 * Typing "#fail" anywhere in a form's message field makes the simulated
 * request fail, so the error UI can be reviewed without a backend.
 */
export function shouldSimulateFailure(...values: (string | undefined)[]): boolean {
  return values.some((value) => value?.toLowerCase().includes("#fail"));
}

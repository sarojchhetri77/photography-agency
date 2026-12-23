/**
 * Where services read and write data.
 * "mock": typed records from src/data/mock, writes simulated in memory (current phase).
 * "api":  reserved for the backend phase; see docs/BACKEND_INTEGRATION.md.
 */
export type DataSource = "mock" | "api";

export const DATA_SOURCE: DataSource =
  process.env.NEXT_PUBLIC_DATA_SOURCE === "api" ? "api" : "mock";

export function assertMockSource(service: string): void {
  if (DATA_SOURCE !== "mock") {
    throw new Error(
      `${service}: DATA_SOURCE="api" is not implemented yet. See docs/BACKEND_INTEGRATION.md.`,
    );
  }
}

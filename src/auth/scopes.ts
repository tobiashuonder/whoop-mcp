import { homedir } from "node:os";
import { join } from "node:path";
import { WHOOP_REQUIRED_SCOPES } from "../api/endpoints.js";

const readScopes = WHOOP_REQUIRED_SCOPES.split(" ").filter((scope) => scope.startsWith("read:"));

/** Leave existing installations alone. A limited grant must never reuse broader cached tokens. */
export function scopeOptions(value: string | undefined): { scopes?: string; tokenDir?: string } {
  if (value === undefined) return {};
  const requested = new Set(value.trim().split(/\s+/));
  const selected = readScopes.filter((scope) => requested.has(scope));
  if (selected.length !== requested.size) {
    throw new Error(`WHOOP_READ_SCOPES requires one or more of: ${readScopes.join(" ")}`);
  }

  // Canonical ordering gives the same cache for equivalent lists.
  const key = selected.map((scope) => scope.slice("read:".length)).join("-");
  return {
    scopes: ["offline", ...selected].join(" "),
    tokenDir: join(homedir(), ".whoop-mcp", `scopes-${key}`),
  };
}

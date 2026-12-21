/**
 * USD per million tokens (first-party API, Dec 2026). Cache writes are 1.25x input (5-minute TTL).
 * Update when prices change; old results keep the cost they were recorded with.
 */
export const PRICES: Record<string, { input: number; output: number; cacheRead: number }> = {
  "claude-fable-5-2": { input: 8, output: 40, cacheRead: 0.2 },
  "claude-opus-5-5": { input: 4, output: 20, cacheRead: 0.2 },
  "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.1 },
  // Haiku 5.5 doubles past 100K-token prompts; no context here comes close.
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01 },
};

export function costOf(
  model: string,
  u: { input: number; cacheWrite: number; cacheRead: number; output: number },
): number | null {
  const p = PRICES[model];
  if (!p) return null;
  return (
    (u.input * p.input +
      u.cacheWrite * p.input * 1.25 +
      u.cacheRead * p.cacheRead +
      u.output * p.output) /
    1e6
  );
}

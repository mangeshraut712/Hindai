export type SadhanaHistorySummary = {
  totalChants: number;
  totalMalas: number;
  totalSessions: number;
};

/** Summarize untrusted local history without changing the saved records. */
export function summarizeSadhanaHistory(value: unknown): SadhanaHistorySummary {
  let totalChants = 0;
  let totalSessions = 0;
  if (Array.isArray(value)) {
    for (const entry of value) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const count: unknown = entry.count;
      if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 0) continue;
      const nextTotal = totalChants + count;
      if (!Number.isSafeInteger(nextTotal)) continue;
      totalChants = nextTotal;
      totalSessions += 1;
    }
  }
  return { totalChants, totalMalas: Math.floor(totalChants / 108), totalSessions };
}

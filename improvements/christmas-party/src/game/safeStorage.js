// Conservative read validation for values this variant might overwrite.
export function scoreValue(raw) {
  if (raw === null || raw === undefined) return 0;
  if (typeof raw !== "number" && typeof raw !== "string") throw new Error("Invalid score");
  if (typeof raw === "string" && !/^\d+$/.test(raw)) throw new Error("Invalid score");
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 0) throw new Error("Invalid score");
  return value;
}
export function topValue(raw, unpackTop) {
  if (raw === null || raw === undefined) return [];
  const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!Array.isArray(parsed)) throw new Error("Invalid leaderboard");
  for (const row of parsed) {
    const id = Array.isArray(row) ? row[0] : row?.id;
    const name = Array.isArray(row) ? row[1] : row?.name;
    const score = Array.isArray(row) ? row[2] : row?.score;
    if ((typeof id !== "string" && typeof id !== "number") || !String(id) ||
        typeof name !== "string" || !name.trim() || score == null)
      throw new Error("Invalid leaderboard row");
    scoreValue(score);
  }
  return unpackTop(parsed);
}

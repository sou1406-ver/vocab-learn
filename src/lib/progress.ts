import type { Row } from "../data/load";
import type { Progress } from "../data/types";
import { intervals, type History } from "./srs";
import { day } from "./date";
export const wordOf = (senseId: string) => senseId.split("#")[0];
const list = (history: History) =>
  Object.values(history).filter((p): p is Progress => !!p);
/** Kept for a month or more: recall has reached box 5. */
export const lasting = (p: Progress) =>
  p.state === "stable" || (p.recall?.box ?? 0) >= 5;
/** Counts words, not senses. A word takes the state of its best sense. */
export function counts(history: History) {
  const best = new Map<string, number>();
  for (const p of list(history)) {
    const level = lasting(p) ? 2 : p.recall ? 1 : 0;
    const id = wordOf(p.senseId);
    best.set(id, Math.max(level, best.get(id) ?? 0));
  }
  const at = (n: number) => [...best.values()].filter((v) => v === n).length;
  return { known: at(2), learning: at(1), seen: at(0) };
}
/** Senses in each review box, from the 1-day box to the 60-day box. */
export function boxes(history: History) {
  return intervals.map((days, i) => ({
    days,
    count: list(history).filter((p) => p.recall?.box === i + 1).length,
  }));
}
function monday(date: string) {
  const at = new Date(date + "T00:00:00Z");
  at.setUTCDate(at.getUTCDate() - ((at.getUTCDay() + 6) % 7));
  return at.toISOString().slice(0, 10);
}
/** Senses first met in each of the last weeks, oldest first. */
export function weeks(history: History, size = 8, now = new Date()) {
  const met = list(history).flatMap((p) =>
    p.firstSeen?.date ? [monday(p.firstSeen.date)] : [],
  );
  return Array.from({ length: size }, (_, i) => {
    const start = monday(day(now, (i - size + 1) * 7));
    return { start, count: met.filter((d) => d === start).length };
  });
}
function pick(items: Progress[], rows: Row[], size: number) {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const used = new Set<string>();
  const found: { row: Row; progress: Progress }[] = [];
  for (const progress of items) {
    const id = wordOf(progress.senseId);
    const row = byId.get(id);
    if (!row || row.compact || used.has(id)) continue;
    used.add(id);
    found.push({ row, progress });
    if (found.length === size) break;
  }
  return found;
}
export function recent(history: History, rows: Row[], size: number) {
  return pick(
    list(history).sort((a, b) =>
      (b.firstSeen?.date ?? "").localeCompare(a.firstSeen?.date ?? ""),
    ),
    rows,
    size,
  );
}
export function forgotten(history: History, rows: Row[], size: number) {
  return pick(
    list(history)
      .filter((p) => p.recall?.lapses && !lasting(p))
      .sort((a, b) => b.recall!.lapses! - a.recall!.lapses!),
    rows,
    size,
  );
}

import { day } from "../../lib/date";
const key = "vocab.daily";
/** Share of right answers that passes the daily challenge. */
export const goal = 0.8;
type Daily = { last?: string; streak?: number };
function load(): Daily {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
  } catch {
    return {};
  }
}
function hash(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15;
  return Math.imul(h, 2246822519) >>> 0;
}
/** The same game all day for everyone, whatever else is in the list. */
export function todays(ids: string[], date = day()): string | undefined {
  return ids.reduce<string | undefined>(
    (best, id) =>
      best === undefined || hash(date + id) < hash(date + best) ? id : best,
    undefined,
  );
}
export function advance(old: Daily, today: string, yesterday: string): Daily {
  if (old.last === today) return old;
  return {
    last: today,
    streak: old.last === yesterday ? (old.streak ?? 0) + 1 : 1,
  };
}
export function daily() {
  const { last, streak = 0 } = load();
  const done = last === day();
  return { done, streak: done || last === day(new Date(), -1) ? streak : 0 };
}
export function pass() {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(advance(load(), day(), day(new Date(), -1))),
    );
  } catch {
    // A full device only loses the streak, never the result.
  }
}

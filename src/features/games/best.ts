const key = "vocab.best";
type Best = Record<string, number | undefined>;
export function bests(): Best {
  try {
    const all: Best = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
    // Memory once counted turns; those few are not a score.
    for (const id in all)
      if (id.endsWith(":memory") && all[id]! < 50) delete all[id];
    return all;
  } catch {
    return {};
  }
}
// For a time the lowest value is the best.
export function better(value: number, old: number | undefined, lower: boolean) {
  return old === undefined
    ? lower || value > 0
    : lower
      ? value < old
      : value > old;
}
/** The best of a game, or of the games it took in. */
export const bestOf = (ids: string[], all = bests()) =>
  ids
    .map((id) => all[id])
    .reduce((a, b) => (a === undefined || (b ?? 0) > a ? b : a));
export function record(ids: string[], value: number, lower: boolean) {
  const [id] = ids;
  const all = bests();
  const old = lower ? all[id] : bestOf(ids, all);
  const fresh = better(value, old, lower);
  if (fresh)
    try {
      localStorage.setItem(key, JSON.stringify({ ...all, [id]: value }));
    } catch {
      // A full device only loses the record, never the result.
    }
  return { fresh, old };
}

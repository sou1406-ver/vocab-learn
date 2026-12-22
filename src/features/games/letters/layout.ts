export type Placed = { text: string; x: number; y: number; down: boolean };
const cells = (p: Placed) =>
  [...p.text].map((l, i) => ({
    l,
    x: p.x + (p.down ? 0 : i),
    y: p.y + (p.down ? i : 0),
  }));
/** Places words in order, each crossing an earlier one; skips what won't fit. */
export function layout(words: string[], width = 11): Placed[] {
  const placed: Placed[] = [];
  const grid = new Map<string, string>();
  const at = (x: number, y: number) => grid.get(x + "," + y);
  function fits(p: Placed) {
    const all = [...placed, p].flatMap(cells);
    const xs = all.map((c) => c.x);
    const ys = all.map((c) => c.y);
    if (Math.max(...xs) - Math.min(...xs) >= width) return false;
    if (Math.max(...ys) - Math.min(...ys) >= width) return false;
    const [dx, dy] = p.down ? [0, 1] : [1, 0];
    const n = p.text.length;
    if (at(p.x - dx, p.y - dy) || at(p.x + dx * n, p.y + dy * n)) return false;
    return cells(p).every(({ l, x, y }) => {
      const here = at(x, y);
      return here ? here === l : !at(x + dy, y + dx) && !at(x - dy, y - dx);
    });
  }
  function add(p: Placed) {
    placed.push(p);
    for (const { l, x, y } of cells(p)) grid.set(x + "," + y, l);
  }
  for (const text of words) {
    if (!placed.length) {
      add({ text, x: 0, y: 0, down: false });
      continue;
    }
    const spot = placed
      .flatMap((q) =>
        cells(q).flatMap(({ l, x, y }) =>
          [...text].flatMap((k, i) =>
            k === l
              ? [
                  {
                    text,
                    down: !q.down,
                    x: q.down ? x - i : x,
                    y: q.down ? y : y - i,
                  },
                ]
              : [],
          ),
        ),
      )
      .find(fits);
    if (spot) add(spot);
  }
  const left = Math.min(...placed.map((p) => p.x));
  const top = Math.min(...placed.map((p) => p.y));
  return placed.map((p) => ({ ...p, x: p.x - left, y: p.y - top }));
}
export { cells };

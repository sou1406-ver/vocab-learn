export const side = 4;
const lines = [
  ...Array.from({ length: side }, (_, r) =>
    Array.from({ length: side }, (_, c) => r * side + c),
  ),
  ...Array.from({ length: side }, (_, c) =>
    Array.from({ length: side }, (_, r) => r * side + c),
  ),
  Array.from({ length: side }, (_, i) => i * (side + 1)),
  Array.from({ length: side }, (_, i) => (i + 1) * (side - 1)),
];
/** The finished row, column or diagonal, if there is one. */
export const line = (marked: (cell: number) => boolean) =>
  lines.find((l) => l.every(marked));
/** The free cell on the line that is closest to done; ties go at random. */
export function best(marked: (cell: number) => boolean) {
  let top = -1;
  let spots: number[] = [];
  for (const l of lines) {
    const count = l.filter(marked).length;
    if (count === side || count < top) continue;
    if (count > top) spots = [];
    top = count;
    spots.push(...l.filter((c) => !marked(c)));
  }
  return spots[Math.floor(Math.random() * spots.length)];
}

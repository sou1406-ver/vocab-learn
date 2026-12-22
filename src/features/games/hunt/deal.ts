import { shuffle } from "../game";
export const size = 7;
const random = (limit: number) => Math.floor(Math.random() * limit);
export function path(start: number, end: number) {
  const x = (end % size) - (start % size),
    y = Math.floor(end / size) - Math.floor(start / size);
  if (x < 0 || y < 0 || (x && y && x !== y)) return [];
  const step = Math.sign(x) + size * Math.sign(y);
  return Array.from({ length: Math.max(x, y) + 1 }, (_, i) => start + i * step);
}
const ways = [
  [1, 0],
  [0, 1],
  [1, 1],
];
/** Where every word goes, none sharing a cell; undefined when stuck. */
function place(words: string[]) {
  const taken = new Set<number>();
  const spots: Record<string, number[]> = {};
  for (const word of [...words].sort((a, b) => b.length - a.length)) {
    let cells: number[] | undefined;
    for (let i = 0; i < 60 && !cells; i++) {
      const [dx, dy] = ways[random(3)];
      const reach = word.length - 1;
      const first =
        random(size - dx * reach) + size * random(size - dy * reach);
      const line = path(first, first + reach * (dx + size * dy));
      if (line.every((c) => !taken.has(c))) cells = line;
    }
    if (!cells) return;
    cells.forEach((c) => taken.add(c));
    spots[word] = cells;
  }
  return spots;
}
/** A letter grid whose spare letters, read in order, spell a secret line. */
export function field(words: string[], lines: string[]) {
  let spots = place(words);
  while (!spots) spots = place(words);
  const letters = Array<string>(size * size).fill("");
  for (const word of words)
    spots[word].forEach((c, i) => (letters[c] = word[i].toUpperCase()));
  const spare = letters.flatMap((l, i) => (l ? [] : [i]));
  const plain = (line: string) => line.toUpperCase().replace(/[^A-Z]/g, "");
  const secret = shuffle(lines)
    .filter((line) => plain(line).length <= spare.length)
    .sort((a, b) => plain(b).length - plain(a).length)
    .slice(0, 3);
  const line = shuffle(secret)[0] ?? "";
  const code = plain(line);
  spare.forEach((c, i) => (letters[c] = code[i] ?? "★"));
  return { letters, spots, secret: line };
}

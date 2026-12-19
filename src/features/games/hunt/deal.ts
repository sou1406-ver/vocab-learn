export const size = 6;
function random(limit: number) {
  return Math.floor(Math.random() * limit);
}
export function path(start: number, end: number) {
  const x = (end % size) - (start % size),
    y = Math.floor(end / size) - Math.floor(start / size);
  if (x < 0 || y < 0 || (x && y && x !== y)) return [];
  const step = Math.sign(x) + size * Math.sign(y);
  return Array.from({ length: Math.max(x, y) + 1 }, (_, i) => start + i * step);
}
export function field(text: string) {
  const letters = Array.from({ length: size * size }, () =>
    String.fromCharCode(65 + random(26)),
  );
  const [dx, dy] = [
    [1, 0],
    [0, 1],
    [1, 1],
  ][random(3)];
  const first =
    random(size - dx * (text.length - 1)) +
    size * random(size - dy * (text.length - 1));
  const cells = path(first, first + (text.length - 1) * (dx + size * dy));
  cells.forEach((c, i) => (letters[c] = text[i].toUpperCase()));
  return { cells, letters };
}

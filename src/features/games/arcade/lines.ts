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

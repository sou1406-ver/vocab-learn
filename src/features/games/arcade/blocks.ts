import { shuffle, type Card } from "../game";
export const wide = 10;
export const tall = 16;
/** The seven shapes, as squares of a box that turns around its centre. */
const shapes = {
  I: ["....", "####", "....", "...."],
  O: ["##", "##"],
  T: [".#.", "###", "..."],
  S: [".##", "##.", "..."],
  Z: ["##.", ".##", "..."],
  J: ["#..", "###", "..."],
  L: ["..#", "###", "..."],
};
export type Kind = keyof typeof shapes;
export const kinds = Object.keys(shapes) as Kind[];
/** A gold block blows up every row it lands on. */
export type Block = { kind: Kind; gold?: boolean };
export type Piece = Block & { turn: number; x: number; y: number };
export type Cell = Kind | "stone" | undefined;
export type Well = {
  /** From the top down. */
  cells: Cell[][];
  piece?: Piece;
  queue: Block[];
  held?: Block;
  /** One swap for each block. */
  swapped?: boolean;
  lines: number;
  lost?: boolean;
};
type Spot = [x: number, y: number];
export function squares({ kind, turn }: { kind: Kind; turn: number }): Spot[] {
  const last = shapes[kind].length - 1;
  let list = shapes[kind].flatMap((row, y) =>
    [...row].flatMap((c, x): Spot[] => (c === "#" ? [[x, y]] : [])),
  );
  for (let i = 0; i < turn % 4; i++)
    list = list.map(([x, y]): Spot => [last - y, x]);
  return list;
}
export const cover = (piece: Piece) =>
  squares(piece).map(([x, y]): Spot => [x + piece.x, y + piece.y]);
/** Squares above the edge are fine; that is where blocks come from. */
const free = (cells: Cell[][], piece: Piece) =>
  cover(piece).every(
    ([x, y]) => x >= 0 && x < wide && y < tall && !cells[y]?.[x],
  );
const row = (): Cell[] => Array<Cell>(wide).fill(undefined);
export const empty = (): Well => ({
  cells: Array.from({ length: tall }, row),
  queue: [],
  lines: 0,
});
function enter(well: Well, block?: Block): Well {
  if (!block) return { ...well, piece: undefined };
  const size = shapes[block.kind].length;
  const piece = {
    ...block,
    turn: 0,
    x: Math.floor((wide - size) / 2),
    y: block.kind === "I" ? -1 : 0,
  };
  return { ...well, piece, lost: !free(well.cells, piece) };
}
/** Brings the next block in when none is falling. */
function next(well: Well): Well {
  if (well.piece || well.lost) return well;
  const [block, ...queue] = well.queue;
  return enter({ ...well, queue }, block);
}
export const add = (well: Well, block: Block) =>
  next({ ...well, queue: [...well.queue, block] });
export function move(well: Well, dx: number, dy = 0): Well {
  const { piece, cells } = well;
  if (!piece) return well;
  const to = { ...piece, x: piece.x + dx, y: piece.y + dy };
  return free(cells, to) ? { ...well, piece: to } : well;
}
/** Turns right; next to a wall or a block it steps aside. */
export function spin(well: Well): Well {
  const { piece, cells } = well;
  if (!piece) return well;
  for (const [dx, dy] of [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, -1],
    [-1, -1],
    [1, -1],
    [-2, 0],
    [2, 0],
    [0, -2],
  ]) {
    const to = {
      ...piece,
      turn: (piece.turn + 1) % 4,
      x: piece.x + dx,
      y: piece.y + dy,
    };
    if (free(cells, to)) return { ...well, piece: to };
  }
  return well;
}
/** Where the falling block would land. */
export function ghost({ cells, piece }: Well): Piece | undefined {
  if (!piece) return;
  let to = piece;
  while (free(cells, { ...to, y: to.y + 1 })) to = { ...to, y: to.y + 1 };
  return to;
}
export function hold(well: Well): Well {
  const { piece, held, swapped, queue } = well;
  if (!piece || swapped || (!held && !queue.length)) return well;
  const kept = {
    ...well,
    held: { kind: piece.kind, gold: piece.gold },
    piece: undefined,
  };
  return { ...(held ? enter(kept, held) : next(kept)), swapped: true };
}
/** Drops the block, clears rows and brings in the next one. */
export function land(well: Well): { well: Well; full: number[]; at: Spot[] } {
  const piece = ghost(well);
  if (!piece) return { well, full: [], at: [] };
  const at = cover(piece);
  const cells = well.cells.map((r) => [...r]);
  for (const [x, y] of at) if (y >= 0) cells[y][x] = piece.kind;
  const full = cells.flatMap((r, y) =>
    r.every(Boolean) || (piece.gold && at.some((s) => s[1] === y)) ? [y] : [],
  );
  const kept = cells.filter((_, y) => !full.includes(y));
  while (kept.length < tall) kept.unshift(row());
  const after: Well = {
    ...well,
    cells: kept,
    piece: undefined,
    swapped: false,
    lines: well.lines + full.length,
    lost: at.some(([, y]) => y < 0) && !full.length,
  };
  return { well: next(after), full, at };
}
/** A wrong word pushes a row of stone up from below, with one gap. */
export function punish(well: Well): Well {
  const gap = Math.floor(Math.random() * wide);
  const cells = [
    ...well.cells.slice(1),
    row().map((_, x): Cell => (x === gap ? undefined : "stone")),
  ];
  let { piece } = well;
  if (piece && !free(cells, piece)) piece = { ...piece, y: piece.y - 1 };
  return { ...well, cells, piece, lost: well.cells[0].some(Boolean) };
}
/** Calm mode never ends: a full well loses its lower half instead. */
export const relief = (well: Well): Well =>
  next({
    ...well,
    lost: false,
    piece: undefined,
    cells: [
      ...Array.from({ length: tall / 2 }, row),
      ...well.cells.slice(0, tall / 2),
    ],
  });
/** All seven shapes come once before any of them returns. */
export function bag() {
  let left: Kind[] = [];
  return () => {
    if (!left.length) left = shuffle(kinds);
    return left.pop()!;
  };
}
export const bare = (word: string) => word.replace(/[^\p{L}\p{N}']+$/u, "");
export type Offer = { word: string; kind: Kind; used?: boolean };
/**
 * The whole sentence at once, mixed with words that do not belong, so both
 * the order and the stacking can be planned.
 */
export function tray(words: string[], pool: Card[], pull: () => Kind): Offer[] {
  const own = words.map((w) => bare(w).toLowerCase());
  const other = new Set<string>();
  const want = words.length > 5 ? 1 : 2;
  for (let i = 0; other.size < want && i < 200; i++) {
    const text = pool[Math.floor(Math.random() * pool.length)].text.split(" ");
    // Small words of other sentences might fit after all.
    const word = bare(text[Math.floor(Math.random() * text.length)]);
    if (/^[a-z]{4,}$/.test(word) && !own.includes(word)) other.add(word);
  }
  return shuffle([...words.map(bare), ...other]).map((word) => ({
    word,
    kind: pull(),
  }));
}

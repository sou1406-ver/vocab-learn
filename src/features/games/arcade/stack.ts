import { shuffle, type Card } from "../game";
export const height = 7;
export type Goal = { card: Card; words: string[] };
type Row = (string | undefined)[];
export type Well = {
  columns: number;
  goals: Goal[];
  /** From the bottom up, on top of the stones. */
  rows: Row[];
  stones: number;
  queue: string[];
  held?: string;
  falling?: string;
  column: number;
  /** Rows fallen from the top. */
  y: number;
  cleared: number;
  lost: boolean;
};
export type Landing = {
  well: Well;
  row: number;
  /** The sentence that was finished or broken by this block. */
  cleared?: Goal;
  broken?: Goal;
};
/**
 * Finds a sentence of this many words, other than the ones in play. With none
 * in play it may be of another length; next to one, nothing is fine too.
 */
export type Draw = (columns: number, goals: Goal[]) => Goal | undefined;
/** Longer sentences come with every few cleared ones. */
export const width = (cleared: number) =>
  cleared < 3 ? 3 : cleared < 8 ? 4 : 5;
const fits = (row: Row, goals: Goal[]) =>
  goals.filter((g) => row.every((w, c) => w === undefined || w === g.words[c]));
/** Two rows may not both be the start of the same sentence. */
const apart = ([row, ...rows]: Row[], goals: Goal[]): boolean =>
  !row ||
  fits(row, goals).some((g) =>
    apart(
      rows,
      goals.filter((o) => o !== g),
    ),
  );
const depth = (well: Well, column: number) => {
  const free = well.rows.findIndex((r) => r[column] === undefined);
  return free < 0 ? well.rows.length : free;
};
/** How far the falling block can sink in this column. */
export const floor = (well: Well, column = well.column) =>
  height - 1 - well.stones - depth(well, column);
/**
 * A new sentence joins while one word of the old one is still loose, so at
 * most one word can be in the way: that is what the holding box is for.
 */
function refill(well: Well, draw: Draw): Well {
  const next = { ...well };
  // Longer sentences wait until the well has no unfinished one.
  const wider = width(next.cleared) > next.columns;
  const loose =
    next.queue.length + Number(!!next.held) + Number(!!next.falling);
  if (!next.goals.length || (next.goals.length < 2 && loose <= 1 && !wider)) {
    const goal = draw(
      next.goals.length ? next.columns : width(next.cleared),
      next.goals,
    );
    if (!goal) return lift(next);
    next.columns = goal.words.length;
    next.goals = [...next.goals, goal];
    const fresh = shuffle(goal.words);
    const [old, ...rest] = next.queue;
    next.queue = old
      ? [fresh[0], ...shuffle([old, fresh[1]]), ...rest, ...fresh.slice(2)]
      : fresh;
  }
  return lift(next);
}
/** Brings the next word to the top. */
function lift(well: Well): Well {
  const next = { ...well };
  if (!next.falling) {
    [next.falling, ...next.queue] = next.queue;
    next.y = 0;
    if (!next.falling) {
      next.falling = next.held;
      next.held = undefined;
    }
    next.column = Math.min(next.column, next.columns - 1);
  }
  return next;
}
export const open = (draw: Draw): Well =>
  refill(
    {
      columns: width(0),
      goals: [],
      rows: [],
      stones: 0,
      queue: [],
      column: 1,
      y: 0,
      cleared: 0,
      lost: false,
    },
    draw,
  );
export function land(well: Well, draw: Draw): Landing {
  const { falling, column, columns } = well;
  const at = depth(well, column);
  const before = well.rows[at] ?? Array<undefined>(columns).fill(undefined);
  const row = before.with(column, falling);
  const [goal] = fits(row, well.goals);
  const others = well.rows.filter((_, i) => i !== at);
  let next: Well = { ...well, falling: undefined };
  let cleared: Goal | undefined;
  let broken: Goal | undefined;
  if (!goal || !apart([row, ...others], well.goals)) {
    broken = before.some(Boolean)
      ? fits(before, well.goals)[0]
      : well.goals.find((g) => g.words.includes(falling!));
    // The words come back, but a stone row now lies under everything.
    const loose = [...row.filter((w) => w !== undefined), ...well.queue];
    const first =
      (others.length && fits(others[0], well.goals)[0]) || well.goals[0];
    const urgent: string[] = [];
    const missing = first.words.filter((w, c) => w !== others[0]?.[c]);
    for (const w of missing) {
      const i = loose.indexOf(w);
      if (i >= 0) urgent.push(...loose.splice(i, 1));
    }
    next = {
      ...next,
      rows: others,
      stones: well.stones + 1,
      queue: [...shuffle(urgent), ...loose],
    };
  } else if (row.every((w) => w !== undefined)) {
    cleared = goal;
    next = {
      ...next,
      rows: others,
      goals: well.goals.filter((g) => g !== goal),
      stones: Math.max(0, well.stones - 1),
      cleared: well.cleared + 1,
    };
  } else {
    const rows = [...well.rows];
    rows[at] = row;
    next = { ...next, rows };
  }
  next = refill(next, draw);
  next.lost = next.stones + next.rows.length >= height;
  return { well: next, row: at + well.stones, cleared, broken };
}
/** Swaps the falling word with the box, or puts it there for later. */
export function swap(well: Well): Well {
  if (well.held)
    return { ...well, falling: well.held, held: well.falling, y: 0 };
  const [falling, ...queue] = well.queue;
  return falling ? { ...well, falling, queue, held: well.falling, y: 0 } : well;
}

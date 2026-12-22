import { shuffle, type Card } from "../game";
import type { Walk } from "../bank/mazes";
export type Tile = { key: number; word: string; trap?: boolean };
/** A whole sentence in planks, and the pile they are taken from. */
export type Bridge = { card: Card; planks: string[]; pile: Tile[] };
const low = (w: string) => w.toLowerCase().replace(/[^\w']/g, "");
/** Traps are wrong forms from the grammar bank, or words of other lines. */
export function build(card: Card, others: string[]): Bridge {
  const steps = (card as Walk).steps;
  const planks = steps
    ? steps.flatMap(([right]) => right.split(" "))
    : card.text.split(" ");
  const have = new Set(planks.map(low));
  const traps: string[] = [];
  for (const w of shuffle(
    steps ? steps.flatMap(([, ...wrong]) => wrong) : others,
  )) {
    if (traps.length === 2) break;
    // A capital or a full stop would give the trap away.
    if (have.has(low(w)) || (!steps && !/^[a-z]+$/.test(w))) continue;
    have.add(low(w));
    traps.push(w);
  }
  return {
    card,
    planks,
    pile: shuffle([
      ...planks.map((word) => ({ word })),
      ...traps.map((word) => ({ word, trap: true })),
    ]).map((t, key) => ({ ...t, key })),
  };
}

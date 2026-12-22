import { shuffle, type Card } from "../game";
import type { Walk } from "../bank/mazes";
/** One plank: the word that belongs there and what else is offered. */
export type Plank = { word: string; offer: string[] };
export type Bridge = { card: Card; planks: Plank[] };
const count = 3;
/** Wrong turns come from the grammar bank, or from the rest of the line. */
export function build(card: Card, others: string[]): Bridge {
  const steps = (card as Walk).steps;
  const words = steps ? steps.map(([right]) => right) : card.text.split(" ");
  const planks = words.flatMap((word, i): Plank[] => {
    const wrong = steps?.[i].slice(1) ?? [];
    if (steps && !wrong.length)
      // A stretch between two forks is given word by word.
      return word.split(" ").map((w) => ({ word: w, offer: [] }));
    return [{ word, offer: wrong }];
  });
  const all = planks.map((p) => p.word);
  return {
    card,
    planks: planks.map(({ word, offer }, i) => {
      const same = (w: string) => w.toLowerCase() === word.toLowerCase();
      const spare = [
        ...offer,
        ...shuffle(all.slice(i + 1)),
        ...shuffle(all.slice(0, i)),
        ...shuffle(others),
      ].filter((w, at, list) => !same(w) && list.indexOf(w) === at);
      return { word, offer: shuffle([word, ...spare.slice(0, count - 1)]) };
    }),
  };
}

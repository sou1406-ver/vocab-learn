import { shuffle, type Card } from "../game";
export function statements(cards: Card[]) {
  const flags = shuffle(cards.map((_, i) => i % 2 === 0));
  const offset = 1 + Math.floor(Math.random() * (cards.length - 1));
  return cards.map((c, i) =>
    flags[i] ? c.meaning : cards[(i + offset) % cards.length].meaning,
  );
}

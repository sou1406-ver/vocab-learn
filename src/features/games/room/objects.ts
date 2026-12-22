import type { Row } from "../../../data/load";
import { shuffle, type Card } from "../game";
// Each name has a picture at public/objects/<name>.webp.
export const objects = [
  "apple",
  "bag",
  "ball",
  "bell",
  "book",
  "box",
  "cake",
  "camera",
  "cat",
  "clock",
  "computer",
  "cup",
  "fish",
  "flower",
  "gift",
  "guitar",
  "key",
  "lamp",
  "letter",
  "map",
  "phone",
  "radio",
  "shirt",
  "ticket",
  "umbrella",
] as const;
export type Thing = (typeof objects)[number];
// Percent positions of the bottom centre of each object in the room.
export const spots = [
  [10, 27],
  [27, 27],
  [44, 27],
  [10, 50],
  [27, 50],
  [44, 50],
  [66, 62],
  [82, 62],
  [12, 93],
  [32, 86],
  [53, 94],
  [90, 95],
];
export function roomCards(rows: Row[]): Card[] {
  return objects.flatMap((name) => {
    const row = rows.find((r) => r.text === name && r.pos === "n");
    return row ? [{ id: row.id, text: name, meaning: row.meaning }] : [];
  });
}
export function furnish(cards: Card[]) {
  const wanted = cards.map((c) => c.text as Thing);
  const extra = shuffle(objects.filter((n) => !wanted.includes(n)));
  return shuffle([...wanted, ...extra].slice(0, spots.length));
}

import {
  Apple,
  Backpack,
  Bell,
  BookOpen,
  CakeSlice,
  Camera,
  Cat,
  Clock,
  Coffee,
  Fish,
  Flower2,
  Gift,
  Guitar,
  Key,
  Lamp,
  Laptop,
  Mail,
  Map,
  Package,
  Radio,
  Shirt,
  Smartphone,
  Ticket,
  Umbrella,
  Volleyball,
} from "lucide-react";
import type { Row } from "../../../data/load";
import { shuffle, type Card } from "../game";
export const objects = {
  apple: Apple,
  bag: Backpack,
  ball: Volleyball,
  bell: Bell,
  book: BookOpen,
  box: Package,
  cake: CakeSlice,
  camera: Camera,
  cat: Cat,
  clock: Clock,
  computer: Laptop,
  cup: Coffee,
  fish: Fish,
  flower: Flower2,
  gift: Gift,
  guitar: Guitar,
  key: Key,
  lamp: Lamp,
  letter: Mail,
  map: Map,
  phone: Smartphone,
  radio: Radio,
  shirt: Shirt,
  ticket: Ticket,
  umbrella: Umbrella,
};
export type Thing = keyof typeof objects;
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
const names = Object.keys(objects) as Thing[];
export function roomCards(rows: Row[]): Card[] {
  return names.flatMap((name) => {
    const row = rows.find((r) => r.text === name && r.pos === "n");
    return row ? [{ id: row.id, text: name, meaning: row.meaning }] : [];
  });
}
export function furnish(cards: Card[]) {
  const wanted = cards.map((c) => c.text as Thing);
  const extra = shuffle(names.filter((n) => !wanted.includes(n)));
  return shuffle([...wanted, ...extra].slice(0, spots.length));
}

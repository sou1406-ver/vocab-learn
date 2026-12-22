import { shuffle, type Card } from "../game";
import { groups } from "./groups";
import { couples } from "./opposites";
import { riddle, riddles } from "./riddles";
export type Place = "desk" | "picture" | "shelf";
export const places: Place[] = ["desk", "picture", "shelf"];
/** A lock opened by an answer; `options` missing means it is typed. */
export type Clue = {
  card: Card;
  ask: string;
  right: string;
  options?: string[];
  digit: number;
};
export type Room = {
  clues: Record<Place, Clue>;
  note: string;
  noteVi: string;
  /** The digits in the order the note asks for. */
  code: string;
};
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];
export const numbers =
  "zero one two three four five six seven eight nine ten".split(" ");
const days = "Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(
  " ",
);
const months =
  "January February March April May June July August September October November December".split(
    " ",
  );
type Draft = Omit<Clue, "digit">;
const made = (
  id: string,
  ask: string,
  right: string,
  wrong: string[],
  meaning: string,
): Draft => ({
  card: { id: "clue:" + id, text: right, meaning },
  ask,
  right,
  options: shuffle([right, ...wrong]),
});
const sum = () => {
  const a = 3 + Math.floor(Math.random() * 7);
  const b = 1 + Math.floor(Math.random() * (a - 1));
  const near = shuffle([a - b + 1, a - b - 1, a - b + 2]).filter(
    (n) => n >= 0 && n <= 10,
  );
  return made(
    "sum" + a + b,
    `The code says: ${numbers[a]} minus ${numbers[b]}.`,
    numbers[a - b],
    near.slice(0, 2).map((n) => numbers[n]),
    `${a} trừ ${b} bằng ${a - b}`,
  );
};
const order = () => {
  const list = pick([days, months]);
  const i = 1 + Math.floor(Math.random() * (list.length - 2));
  const after = Math.random() < 0.5;
  return made(
    list[i] + after,
    `A calendar hangs here. What comes ${after ? "after" : "before"} ${list[i]}?`,
    list[after ? i + 1 : i - 1],
    [list[after ? i - 1 : i + 1], list[(i + 3) % list.length]],
    `${after ? "sau" : "trước"} ${list[i]}`,
  );
};
const stranger = () => {
  const [home, other] = shuffle(groups);
  const odd = pick(
    other.words.filter((w) => !home.words.some((h) => h.text === w.text)),
  );
  return made(
    "odd" + home.id + odd.text,
    `Three of these are ${home.text}. Which one is not?`,
    odd.text,
    shuffle(home.words)
      .slice(0, 3)
      .map((w) => w.text),
    odd.meaning + ", không thuộc nhóm " + home.meaning,
  );
};
const against = () => {
  const all = couples.filter((c) => c.kind === "opposite");
  const [one, x, y] = shuffle(all);
  return made(
    "pair" + one.text,
    `The note says: the opposite of “${one.text}”.`,
    one.other,
    [x.other, y.text],
    `${one.otherMeaning}, trái nghĩa với ${one.text}`,
  );
};
const old = (place: Place) => () => {
  const r = pick(riddles.filter((r) => r.place === place));
  const [ask, right] = riddle(r);
  return {
    card: { id: r.id, text: right, meaning: r.meaning },
    ask,
    right,
    options: r.options && shuffle(r.options),
  };
};
/** The safe behind the books opens on a word, not a number. */
const safe = (pool: Card[]) => () => {
  const card = pick(pool.filter((c) => /^[a-z]{3,7}$/.test(c.text)));
  return {
    card,
    ask: "Két chữ: " + card.meaning,
    right: card.text,
  };
};
const the = (p: Place) => "the " + p;
const vi = { desk: "bàn", picture: "tranh", shelf: "kệ" };
/** Tells the order without simply listing it, once the rooms get harder. */
function letter([a, b, c]: Place[], level: number) {
  const up = (s: string) => s[0].toUpperCase() + s.slice(1);
  const ways = [
    `First ${the(a)}, then ${the(b)}. ${up(the(c))} comes last.`,
    `Start with ${the(a)} and finish with ${the(c)}.`,
    `${up(the(c))} is last. ${up(the(a))} comes before ${the(b)}.`,
    `Begin with ${the(a)}. ${up(the(c))} comes after ${the(b)}.`,
    `${up(the(b))} is in the middle. Do not start with ${the(c)}.`,
    `${up(the(b))} comes right after ${the(a)}, but it is not the last one.`,
  ];
  return pick(level < 2 ? ways.slice(0, 2) : ways);
}
export function build(level: number, pool: Card[], last: string[] = []): Room {
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const makers = {
    desk: [old("desk"), sum, sum],
    picture: [old("picture"), stranger, order],
    shelf: [old("shelf"), against, safe(pool), safe(pool)],
  };
  const clues = Object.fromEntries(
    places.map((p, i) => {
      let draft: Draft = pick(makers[p])();
      for (let n = 0; n < 9 && last.includes(draft.card.id); n++)
        draft = pick(makers[p])();
      return [p, { ...draft, digit: digits[i] }];
    }),
  ) as Room["clues"];
  const way = shuffle(places);
  return {
    clues,
    note: letter(way, level),
    noteVi: way.map((p) => vi[p]).join(", rồi "),
    code: way.map((p) => clues[p].digit).join(""),
  };
}

import { groups, type Group } from "../bank/groups";
import { shuffle, type Card } from "../game";
import { clash, type Stream } from "../words";
/** A wave asks either for one kind of thing or for the words on a list. */
export type Rule = { group: Group } | { list: Card[] };
export const wave = 8;
const card = (w: Group["words"][number]): Card => ({
  id: "en:" + w.text,
  ...w,
});
export const members = groups.map((g) => ({ g, cards: g.words.map(card) }));
export function rule(turn: number, words: Stream, last?: Rule): Rule {
  if (turn % 2 === 0) {
    const old = last && "group" in last ? last.group : undefined;
    return { group: shuffle(groups.filter((g) => g !== old))[0] };
  }
  const list: Card[] = [];
  while (list.length < 3)
    list.push(words.next((c) => !list.some((o) => clash(o, c))));
  return { list };
}
export const wanted = (r: Rule, c: Card) =>
  "group" in r
    ? r.group.words.some((w) => w.text === c.text)
    : r.list.some((w) => w.text === c.text);
/** The next word to fall: about half of them are worth catching. */
export function drop(r: Rule, pool: Card[], air: Card[]): Card | undefined {
  const fresh = (c: Card) => !air.some((a) => clash(a, c));
  const right = Math.random() < 0.5;
  if ("group" in r)
    return shuffle(
      members
        .filter((m) => (m.g === r.group) === right)
        .flatMap((m) => m.cards),
    ).find(fresh);
  const open = r.list.filter(fresh);
  if ((right || !air.length) && open.length) return shuffle(open)[0];
  return shuffle(pool).find(
    (c) => fresh(c) && !r.list.some((w) => clash(w, c)),
  );
}
/** A caught word makes room on the list for another. */
export function refill(
  r: Rule,
  caught: Card,
  words: Stream,
  air: Card[],
): Rule {
  if ("group" in r) return r;
  return {
    list: r.list.map((c) =>
      c.text === caught.text
        ? words.next((n) => ![...r.list, ...air].some((o) => clash(o, n)))
        : c,
    ),
  };
}

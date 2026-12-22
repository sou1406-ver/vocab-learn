import { extras, groups, type Group } from "../bank/groups";
import { shuffle, type Card } from "../game";
export type Link = { card: Card; by: "you" | "foe" };
export type Chain = { links: Link[]; topic?: Group };
export const last = (word: string) => word[word.length - 1];
/** Every word of a topic, with a meaning where the dictionary has one. */
export function kin(topic: Group, pool: Card[]): Card[] {
  const texts = new Set([...topic.words.map((w) => w.text), ...extras(topic)]);
  return [...texts].map((text) => {
    const meaning = topic.words.find((w) => w.text === text)?.meaning;
    return (
      pool.find((c) => c.text === text) ?? {
        id: "word:" + text,
        text,
        meaning: meaning ?? "thuộc nhóm " + topic.meaning,
      }
    );
  });
}
/** The words that may come next. */
export function fits({ links, topic }: Chain, pool: Card[]) {
  const used = new Set(links.map((l) => l.card.text));
  const from = topic ? kin(topic, pool) : pool;
  const letter = links.length && last(links[links.length - 1].card.text);
  return from.filter(
    (c) => !used.has(c.text) && (topic || !letter || c.text[0] === letter),
  );
}
/** The fewer words are left, the likelier the rival has none. */
export const stuck = (left: number, skill: number) =>
  left ? Math.min(0.9, skill * (0.04 + 0.7 * Math.exp(-left / 14))) : 1;
/** Letters that few words begin with: end a word on one of these. */
export function weak(pool: Card[], count = 4) {
  const starts: Record<string, number> = {};
  const ends = new Set(pool.map((c) => last(c.text)));
  for (const c of pool) starts[c.text[0]] = (starts[c.text[0]] ?? 0) + 1;
  return [...ends]
    .sort((a, b) => (starts[a] ?? 0) - (starts[b] ?? 0))
    .slice(0, count);
}
/** A word that leaves the next player a way on. */
export function kind(chain: Chain, pool: Card[]) {
  const all = shuffle(fits(chain, pool)).slice(0, 60);
  if (chain.topic) return all[0];
  const open = (c: Card) =>
    fits({ links: [...chain.links, { card: c, by: "foe" }] }, pool).length > 30;
  return all.find(open) ?? all[0];
}
export function open(round: number, pool: Card[]): Chain {
  const topic = round % 3 === 2 ? shuffle(groups)[0] : undefined;
  const card = kind({ links: [], topic }, pool);
  return { topic, links: [{ card, by: "foe" }] };
}

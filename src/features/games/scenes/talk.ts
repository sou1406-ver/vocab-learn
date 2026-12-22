import type { Prompt } from "../bank/writing";
import { shuffle, type Card } from "../game";
import { stream } from "../words";
const speakers = ["linh", "phuc", "hien", "giap"] as const;
const says = [
  (w: string) => `New word for me: “${w}”. How do you use it?`,
  (w: string) => `I need a sentence with “${w}”. Can you help me?`,
  (w: string) => `Tell me something with the word “${w}”!`,
  (w: string) => `Our teacher likes the word “${w}”. What can I say?`,
];
const replies = [
  "Oh, now I get it!",
  "That's a good one. Thanks!",
  "Haha, nice sentence!",
  "I will write that down.",
];
const pick = <T>(list: readonly T[]) =>
  list[Math.floor(Math.random() * list.length)];
/** Written messages first come mixed with questions about any known word. */
export function talk(pool: Card[]) {
  const written = shuffle(
    pool.filter((c): c is Prompt => "ask" in c && "words" in c),
  );
  const lines = pool.filter((c) => c.sentence && c.cue);
  const words = stream(pool.filter((c) => !("ask" in c) && !c.sentence));
  const deck = shuffle(lines);
  let turn = 0;
  return () => {
    const n = turn++;
    let prompt = n % 2 ? undefined : written[n / 2];
    if (!prompt) {
      const c = deck[n % deck.length];
      prompt = {
        id: "say:" + c.text,
        speaker: pick(speakers),
        ask: pick(says)(c.text),
        words: [{ forms: [c.text.toLowerCase()], vi: c.meaning }],
        text: c.sentence!.en,
        meaning: c.sentence!.vi,
        reply: pick(replies),
      };
    }
    const extra = [words.next(), words.next()].filter(
      (c, i, all) => all.findIndex((o) => o.text === c.text) === i,
    );
    return { prompt, extra };
  };
}

import { slips } from "../bank/errors";
import { strange } from "../bank/shifts";
import { shuffle, type Card } from "../game";
/** A line to proofread; without `at` nothing is wrong with it. */
export type Proof = {
  card: Card;
  words: string[];
  at?: number;
  /** What should stand there. */
  right?: string;
  /** Said by someone in the episode, so the mistake is one of memory. */
  told?: boolean;
};
const bare = (word = "") => word.replace(/[^\w']+$/, "");
const one = /^(he|she|it)$/i;
const many = /^(we|they|you)$/i;
const helper = /^(can|can't|will|won't|must|should|don't|doesn't|didn't)$/i;
const counts = /^(two|three|four|five|six|seven|eight|nine|ten|many)$/i;
type Fault = [at: number, wrong: string, why: string];
const swaps: [RegExp, string, string, string][] = [
  [one, "is", "are", "He, she, it đi với is."],
  [one, "has", "have", "He, she, it đi với has."],
  [one, "was", "were", "He, she, it đi với was."],
  [one, "doesn't", "don't", "He, she, it đi với doesn't."],
  [many, "are", "is", "We, they, you đi với are."],
  [many, "were", "was", "We, they, you đi với were."],
  [/^(i|we|they|you)$/i, "have", "has", "I, we, they, you đi với have."],
  [/^(i|we|they|you)$/i, "don't", "doesn't", "I, we, they, you đi với don't."],
];
/** Breaks one word of a right sentence by a rule that is always wrong. */
export function spoil(text: string, verbs: Set<string>): Fault | undefined {
  const words = text.split(" ");
  const found: Fault[] = [];
  words.forEach((word, i) => {
    const next = words[i + 1];
    const before = words[i - 1];
    const core = bare(word);
    const tail = word.slice(core.length);
    if (word === "an") found.push([i, "a", "Trước nguyên âm dùng an."]);
    if (word === "a" && /^[bcdfgjklmnpqrstvwz]/.test(next ?? ""))
      found.push([i, "an", "Trước phụ âm dùng a."]);
    if (!before) return;
    for (const [who, good, bad, why] of swaps)
      if (who.test(before) && word === good) found.push([i, bad, why]);
    if (helper.test(before) && verbs.has(core) && /[^aeiou]$/.test(core))
      found.push([
        i,
        core.replace(/([^aeiou][aeiou])([bgmnpt])$/, "$1$2$2") + "ing" + tail,
        "Sau " + before.toLowerCase() + " dùng động từ nguyên mẫu.",
      ]);
    if (counts.test(before) && /[^s]s$/.test(core) && !/ies$/.test(core))
      found.push([
        i,
        core.slice(0, -1) + tail,
        "Từ hai trở lên thì danh từ thêm -s.",
      ]);
  });
  // Articles are in most sentences; other mistakes go first.
  const rare = found.filter(([, , why]) => !why.startsWith("Trước"));
  return shuffle(rare.length ? rare : found)[0];
}
const lineOf = ({ parts }: (typeof strange)[number]["lines"][number]) =>
  parts.map((p) => p.word);
/** An endless pile: grammar bank, dictionary sentences, episode lines. */
export function pile(pool: Card[], episode: string) {
  const verbs = new Set(
    pool.filter((c) => c.pos === "v").map((c) => c.text.toLowerCase()),
  );
  const lines = pool.filter((c) => c.sentence && !c.pos);
  const broken = lines.flatMap(({ id, sentence }): Proof[] => {
    const fault = spoil(sentence!.en, verbs);
    if (!fault) return [];
    const words = sentence!.en.split(" ");
    const [at, wrong, why] = fault;
    if (why.startsWith("Trước") && Math.random() < 0.85) return [];
    return [
      {
        card: { id: "proof:" + id, text: sentence!.en, meaning: why },
        words: words.with(at, wrong),
        at,
        right: words[at],
      },
    ];
  });
  const bank = slips.map((s): Proof => ({ ...s, card: s }));
  const told = strange
    .filter((s) => s.episode === episode)
    .flatMap((s) =>
      s.lines.flatMap((l): Proof[] => {
        const at = l.parts.findIndex((p) => p.shift);
        const was = s.cards.find((c) => c.id === l.parts[at]?.shift);
        return was
          ? [
              {
                card: {
                  id: was.id,
                  text: was.text,
                  meaning: "từ đúng trong tập",
                },
                words: lineOf(l),
                at,
                right: was.text,
                told: true,
              },
            ]
          : [];
      }),
    );
  const fine = lines.map(({ id, sentence }): Proof => ({
    card: { id: "fine:" + id, text: sentence!.en, meaning: sentence!.vi },
    words: sentence!.en.split(" "),
  }));
  const decks = [shuffle([...bank, ...broken]), shuffle(told), shuffle(fine)];
  const turn = [0, 0, 0];
  return (): Proof => {
    const roll = Math.random();
    const k =
      roll < 0.35 && fine.length ? 2 : roll < 0.5 && told.length ? 1 : 0;
    return decks[k][turn[k]++ % decks[k].length];
  };
}
export type Pile = ReturnType<typeof pile>;

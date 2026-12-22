import { couples } from "../bank/opposites";
import { audible } from "../ear/sound";
import { shuffle, type Card } from "../game";
import { halves } from "../match/deal";
import { clash, type Stream } from "../words";
export type Face = {
  text: string;
  lang: "en" | "vi";
  picture?: boolean;
  /** Heard instead of read. */
  sound?: boolean;
};
export type Pair = { card: Card; faces: [Face, Face] };
export type Deck = { name: string; pairs: Pair[] };
/** Pairs on the table at each level. */
export const size = (level: number) => [3, 4, 6, 6, 8][Math.min(level, 4)];
const en = (text: string): Face => ({ text, lang: "en" });
/** Every level hides another kind of pair. */
export function deck(level: number, words: Stream, pool: Card[]): Deck {
  const count = size(level);
  const chosen: Card[] = [];
  const draw = (fits: (c: Card) => boolean = () => true) => {
    while (chosen.length < count)
      chosen.push(
        words.next((c) => fits(c) && !chosen.some((o) => clash(o, c))),
      );
    return chosen;
  };
  const meaning = (): Deck => ({
    name: "Từ và nghĩa",
    pairs: draw().map((card) => ({
      card,
      faces: [en(card.text), { text: card.meaning, lang: "vi" }],
    })),
  });
  const kinds = [
    meaning,
    (): Deck => ({
      name: "Từ và hình",
      pairs: draw((c) => !!c.pictured).map((card) => ({
        card,
        faces: [en(card.text), { ...en(card.text), picture: true }],
      })),
    }),
    (): Deck => {
      const kind = Math.random() < 0.6 ? "opposite" : "same";
      return {
        name: kind === "opposite" ? "Trái nghĩa" : "Đồng nghĩa",
        pairs: shuffle(couples.filter((c) => c.kind === kind))
          .slice(0, count)
          .map((c) => ({ card: c, faces: [en(c.text), en(c.other)] })),
      };
    },
    (): Deck => {
      const lines = shuffle(
        pool.filter((c) => {
          const long = c.sentence?.en.split(" ").length ?? 0;
          return long >= 4 && long <= 8;
        }),
      ).slice(0, count);
      return lines.length < count
        ? meaning()
        : {
            name: "Hai nửa của một câu",
            pairs: lines.map(({ id, sentence }) => {
              const [a, b] = halves(sentence!.en);
              return {
                card: { id, text: sentence!.en, meaning: sentence!.vi },
                faces: [en(a + " …"), en("… " + b)],
              };
            }),
          };
    },
    (): Deck =>
      audible()
        ? {
            name: "Tiếng đọc và nghĩa",
            pairs: draw().map((card) => ({
              card,
              faces: [
                { ...en(card.text), sound: true },
                { text: card.meaning, lang: "vi" },
              ],
            })),
          }
        : meaning(),
  ];
  return kinds[level % kinds.length]();
}
/** Shuffled tiles in which no two halves of a pair touch, if possible. */
export function lay({ pairs }: Deck, columns: number) {
  const tiles = pairs.flatMap(({ card, faces }) =>
    faces.map((face) => ({ id: card.id, face })),
  );
  let mixed = shuffle(tiles);
  const touching = () =>
    mixed.some(
      (t, i) =>
        t.id === mixed[i + columns]?.id ||
        ((i + 1) % columns > 0 && t.id === mixed[i + 1]?.id),
    );
  // ponytail: a few shuffles are enough; the cap only guards tiny boards
  for (let i = 0; i < 200 && touching(); i++) mixed = shuffle(tiles);
  return mixed;
}

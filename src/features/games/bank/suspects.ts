import { shuffle, type Card } from "../game";
export const suspects = [
  { name: "Mr. Hat", hint: "đội mũ đỏ, đeo kính" },
  { name: "Mia", hint: "nhỏ, đeo túi đỏ" },
  { name: "Anna", hint: "tóc dài, váy xanh lá" },
  { name: "Mr. Gray", hint: "râu bạc, cầm ô" },
];
// clue | nghĩa | numbers of the suspects it fits
export const facts = `The thief is wearing glasses. | Kẻ trộm đeo kính. | 0
The thief is wearing a hat. | Kẻ trộm đội mũ. | 0
The thief does not have a beard. | Kẻ trộm không có râu. | 012
The thief is not wearing a hat. | Kẻ trộm không đội mũ. | 123
The thief has something red. | Kẻ trộm có một món đồ màu đỏ. | 013
The thief is tall. | Kẻ trộm cao. | 02
The thief is not tall. | Kẻ trộm không cao. | 13
The thief is very young. | Kẻ trộm còn rất nhỏ tuổi. | 1
The thief is carrying a bag. | Kẻ trộm mang một cái túi. | 1
The thief is not a child. | Kẻ trộm không phải trẻ con. | 023
The thief has long hair. | Kẻ trộm tóc dài. | 2
The thief is wearing green. | Kẻ trộm mặc đồ xanh lá. | 2
The thief is an old man. | Kẻ trộm là một ông già. | 3
The thief has an umbrella. | Kẻ trộm có một cái ô. | 3
The thief is not wearing green. | Kẻ trộm không mặc đồ xanh lá. | 013
The thief does not have an umbrella. | Kẻ trộm không có ô. | 012`
  .split("\n")
  .map((line) => {
    const [text, meaning, who] = line.split(" | ");
    return { text, meaning, who: [...who].map(Number) };
  });
const crimes = [
  ["The cake is gone!", "Cái bánh biến mất!"],
  ["Someone took the gold ring!", "Có người lấy chiếc nhẫn vàng!"],
  ["The old map is missing!", "Tấm bản đồ cổ bị mất!"],
  ["Who took Linh's sketchbook?", "Ai lấy sketchbook của Linh?"],
  ["The money is not in the safe!", "Tiền không còn trong két!"],
];
export type Case = Card & { clues: typeof facts; thief: number };
/** Clues that rule suspects out one by one; only the last one settles it. */
export function investigate(thief: number) {
  for (;;) {
    const mixed = shuffle(facts.filter((f) => f.who.includes(thief)));
    const clues: typeof facts = [];
    let left = [0, 1, 2, 3];
    for (const f of mixed) {
      const next = left.filter((i) => f.who.includes(i));
      if (next.length === left.length) continue;
      clues.push(f);
      left = next;
      if (left.length === 1) break;
    }
    if (clues.length > 1) return clues;
  }
}
export const cases = (): Case[] =>
  shuffle(crimes)
    .slice(0, 4)
    .map(([text, meaning], i) => {
      const thief = Math.floor(Math.random() * suspects.length);
      return {
        id: "case:" + i,
        text,
        meaning: meaning + " Thủ phạm: " + suspects[thief].name + ".",
        thief,
        clues: investigate(thief),
      };
    });

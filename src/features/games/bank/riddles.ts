import { shuffle, type Card } from "../game";
export type Place = "desk" | "picture" | "shelf" | "door";
export type Riddle = Card & { place: Place; options?: string[] };
// place | riddle | answer | nghĩa | wrong options (none: type the answer)
const raw = `desk | I have hands but no arms. I tell you the time. | clock | đồng hồ
desk | You write with me. I can be blue or black. | pen | bút
desk | I give you light at night. I am on the desk. | lamp | đèn
desk | The drawer needs a code: ten minus three. | seven | bảy | six, eight
desk | I am small and I open doors. | key | chìa khóa
picture | The sun is yellow. The mountains are ___. | green | xanh lá | red, black
picture | Look at the picture. What is in the sky? | the sun | mặt trời | a plane, a bird
picture | I am very high. People like to climb me. | mountain | núi
picture | How many mountains are in the picture? | two | hai | three, five
shelf | I have many pages but I am not a tree. | book | sách
shelf | Which book tells you the meaning of words? | a dictionary | từ điển | a cookbook, a comic
shelf | The yellow ball is on the ___ shelf. | top | trên cùng | middle, bottom
shelf | You go here to borrow books. | library | thư viện
door | Monday, Tuesday, Wednesday, ___ | Thursday | thứ năm | Friday, Sunday
door | The door says: "Push" is the opposite of ___. | pull | kéo | open, stop
door | Two, four, six, ___ | eight | tám | seven, nine
door | I say "Welcome" when you arrive. What do I say when you leave? | goodbye | tạm biệt | hello, sorry`;
export const riddles: Riddle[] = raw.split("\n").map((line) => {
  const [place, riddle, text, meaning, wrong] = line.split(" | ");
  return {
    id: "riddle:" + riddle,
    text: riddle + " → " + text,
    meaning,
    place: place as Place,
    options: wrong ? [text, ...wrong.split(", ")] : undefined,
  };
});
export const riddle = (card: Card) => card.text.split(" → ");
const rooms: Place[] = ["desk", "picture", "shelf", "door"];
/** One riddle for each place. */
export const escapeRoom = (): Riddle[] =>
  rooms.map((place) => shuffle(riddles.filter((r) => r.place === place))[0]);

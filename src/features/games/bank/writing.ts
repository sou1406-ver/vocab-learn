import type { Card } from "../game";
type Speaker = "giap" | "phuc" | "hien" | "linh";
/** Something to answer with a sentence of your own. */
export type Prompt = Card & {
  speaker: Speaker;
  /** The message to answer, or the twist to finish. */
  ask: string;
  words: { forms: string[]; vi: string }[];
  /** What the friend writes back. */
  reply?: string;
};
const parse = (kind: string, raw: string): Prompt[] =>
  raw.split("\n").map((line) => {
    const [speaker, ask, words, text, meaning, reply] = line.split(" | ");
    return {
      id: kind + ":" + ask,
      speaker: speaker as Speaker,
      ask,
      words: words.split(", ").map((w) => {
        const [forms, vi] = w.split("=");
        return { forms: forms.split("/"), vi };
      }),
      text,
      meaning,
      reply,
    };
  });
// speaker | message | words to use (other forms after /) | sample | nghĩa | reply
export const chats = parse(
  "chat",
  `linh | I have a new sketchbook! What can I draw? | draw/drew=vẽ | You can draw your cat. | Bạn vẽ con mèo của bạn đi. | Great idea! I'll start now.
linh | I'm at the store. Do you want some food? | want=muốn | Yes, I want some bread. | Có, mình muốn một ít bánh mì. | OK! See you soon.
linh | My bag is lost! Where did you see it? | see/saw/seen=nhìn thấy | I saw it under the table. | Mình thấy nó dưới gầm bàn. | You saved me! Thank you!
phuc | Let's play basketball after school! What time is good? | time=thời gian | Five is a good time for me. | Năm giờ là hợp với mình. | Cool! Don't be late.
phuc | I'm so hungry. What do you eat for lunch? | eat/ate/eaten=ăn | I eat rice and fish. | Mình ăn cơm với cá. | Now I'm even hungrier!
phuc | We have a big game today! Can you come? | come/came=đến | Yes, I can come at six. | Có, sáu giờ mình đến được. | Yes! We will win for you!
hien | I'm in the library. What book do you like? | like=thích | I like books about animals. | Mình thích sách về động vật. | I know a good one. Wait!
hien | Our English test is tomorrow. Do you need help? | need=cần | Yes, I need help with new words. | Có, mình cần giúp phần từ mới. | Let's study together tonight.
hien | You look tired today. What's wrong? | sleep/slept=ngủ | I did not sleep well last night. | Tối qua mình ngủ không ngon. | Oh no. Please rest, OK?
giap | I'm still in bed. Is it cold outside? | cold=lạnh | Yes, it is very cold today. | Có, hôm nay lạnh lắm. | Then I'm not getting up.
giap | I found a new game. Do you want to know its name? | name=tên | Yes, what is the name of the game? | Có, trò đó tên là gì? | It's a secret. Come and see.
giap | What do you do when you have free time? | music=âm nhạc | I listen to music at home. | Mình nghe nhạc ở nhà. | Same here. Good choice.`,
);
const endings: Record<string, string> = {
  s0e01: `phuc | Nếu Phúc đem con vật nhỏ về nhà thì sao? | home=nhà, take/took=mang đi | Phúc takes the little thing home. | Phúc mang vật nhỏ về nhà.
linh | Nếu cuối cùng cả nhóm đặt được tên cho nó thì sao? | name=tên, new=mới | Its new name is Green. | Tên mới của nó là Green.
hien | Nếu gia đình của nó đến tìm thì sao? | family=gia đình, find/found=tìm thấy | Its family finds it in the alley. | Gia đình nó tìm thấy nó trong ngõ.`,
  s0e02: `phuc | Nếu nó chịu ăn cá của Phúc thì sao? | love=rất thích, fish=cá | The pet loves the fish! | Con pet mê món cá!
linh | Nếu nó ăn hết cả sketchbook của Linh thì sao? | need=cần, new=mới | Linh needs a new sketchbook. | Linh cần một sketchbook mới.
hien | Nếu chính Hiền tìm ra cách giúp nó thì sao? | know/knew=biết, help=giúp | Hiền knows how to help the pet. | Hiền biết cách giúp con pet.`,
  s0e03: `hien | Nếu cả nhóm không bước qua cánh cửa thì sao? | stop=dừng lại, go/went/gone=đi | They stop and go home. | Họ dừng lại và đi về nhà.
giap | Nếu Giáp tìm được đường về thì sao? | way=đường, back=trở lại | Giáp finds the way back. | Giáp tìm được đường về.
phuc | Nếu ở thế giới mới mọi thứ đều khổng lồ thì sao? | big=to, world=thế giới | Every cat is big in this world. | Ở thế giới này con mèo nào cũng to.`,
};
export const twists = Object.fromEntries(
  Object.entries(endings).map(([id, raw]) => [id, parse("ending", raw)]),
);
export const tokens = (text: string) =>
  text
    .toLowerCase()
    .replace(/’/g, "'")
    .match(/[\p{L}\p{M}'-]+/gu) ?? [];
/** Whether the sentence has the word, also as "takes", "wanted" or "coming". */
export function uses(text: string, forms: string[]) {
  const ends = ["", "s", "es", "ed", "d", "ing"];
  return tokens(text).some((t) =>
    forms.some(
      (f) =>
        ends.some((end) => t === f + end) || t === f.replace(/e$/, "") + "ing",
    ),
  );
}
/** Different words, so that repeating one does not fill the sentence. */
export const long = (text: string, least: number) =>
  new Set(tokens(text)).size >= least;

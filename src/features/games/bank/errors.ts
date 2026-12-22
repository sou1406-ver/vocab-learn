import type { Card } from "../game";
// Sentence with [wrong>right] | why
const raw = `She [go>goes] to school every day. | Chủ ngữ she: động từ thêm -s hoặc -es.
I have two [cat>cats]. | Hai con trở lên thì danh từ thêm -s.
He [don't>doesn't] like coffee. | He đi với doesn't.
They [was>were] at home last night. | They đi với were.
I am good [in>at] math. | Cụm đúng là good at.
We went to the park [tomorrow>yesterday]. | Went là quá khứ nên đi với yesterday.
This is [a>an] apple. | Trước nguyên âm dùng an.
She can [sings>sing] very well. | Sau can là động từ nguyên mẫu.
There [is>are] three books on the table. | Ba quyển sách là số nhiều nên dùng are.
My birthday is [on>in] May. | Trước tháng dùng in.
I am [listen>listening] to music now. | Đang làm: am + động từ thêm -ing.
He is [more tall>taller] than me. | Tính từ ngắn thêm -er khi so sánh.
I want [buy>to buy] a new phone. | Sau want là to + động từ.
We [enjoys>enjoy] this game. | We đi với động từ không thêm -s.
She gave [he>him] a gift. | Sau động từ dùng him.
Let's [going>go] home. | Sau let's là động từ nguyên mẫu.
I didn't [saw>see] him. | Sau didn't là động từ nguyên mẫu.
The train leaves [in>at] 7 o'clock. | Trước giờ dùng at.
How [many>much] water do you need? | Water không đếm được nên dùng much.
These shoes [is>are] too small. | Shoes là số nhiều nên dùng are.
My father is [a>an] engineer. | Engineer bắt đầu bằng nguyên âm nên dùng an.
She is the [good>best] student in my class. | Nhất trong nhóm: the best.
I will [called>call] you later. | Sau will là động từ nguyên mẫu.
Does he [plays>play] tennis? | Đã có does thì động từ không thêm -s.`;
export type Slip = Card & { words: string[]; at: number; right: string };
export const slips: Slip[] = raw.split("\n").map((line) => {
  const [sentence, why] = line.split(" | ");
  const [, before, wrong, right, after] = /^(.*?)\[(.+?)>(.+?)\](.*)$/.exec(
    sentence,
  )!;
  const lead = before.trim() ? before.trim().split(" ") : [];
  const [glued, ...rest] = after.split(" ");
  return {
    id: "slip:" + sentence,
    text: before + right + after,
    meaning: why,
    words: [...lead, wrong + glued, ...rest],
    at: lead.length,
    right,
  };
});

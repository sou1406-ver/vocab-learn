import type { Card } from "../game";
/** Each step: the right word first, then wrong turns. */
export type Walk = Card & { steps: string[][] };
// Sentence with {right/wrong/wrong} forks | nghĩa
const mazes = `She {goes/go/going} to school {by/with/at} bus {every/each of/all} day. | Mỗi ngày bạn ấy đi học bằng xe buýt.
I {am/is/are} reading {a/an/many} book {in/on/of} my room. | Tôi đang đọc một quyển sách trong phòng.
There {are/is/am} two {cats/cat/cat's} under {the/a few/an} table. | Có hai con mèo dưới gầm bàn.
He {doesn't/don't/isn't} like {to eat/eats/ate} fish {at/on/to} night. | Anh ấy không thích ăn cá vào buổi tối.
We {went/go/going} to the beach {last/next/ago} Sunday and {swam/swim/swimming}. | Chủ nhật trước chúng tôi ra biển và bơi.
{Can/Do/Are} you {help/helps/helping} me {with/of/by} my homework? | Bạn giúp tôi làm bài tập được không?
My sister {is/are/have} taller {than/then/that} {me/I am be/my}. | Chị tôi cao hơn tôi.
They {will/are/did} visit {their/there/they} grandmother {tomorrow/yesterday/ago}. | Ngày mai họ sẽ thăm bà.
How {much/many/long} {is/are/do} {this/these/those} shirt? | Cái áo này giá bao nhiêu?
{Don't/Doesn't/Not} {open/opens/opening} the window. {It's/Its/It} cold. | Đừng mở cửa sổ. Trời lạnh.
I {have/has/am} never {been/be/went} {to/at/in to} Japan. | Tôi chưa từng đến Nhật.
{Where/Who/What} {do/does/is} you {live/lives/living}? | Bạn sống ở đâu?`;
export const walks: Walk[] = mazes.split("\n").map((line) => {
  const [sentence, meaning] = line.split(" | ");
  const steps = sentence
    .split(/(\{.+?\})/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => (part[0] === "{" ? part.slice(1, -1).split("/") : [part]));
  const text = steps
    .map(([right]) => right)
    .join(" ")
    .replace(/ ([.?!])/g, "$1");
  return {
    id: "maze:" + text,
    text,
    meaning,
    steps: steps.filter(([word]) => /\w/.test(word)),
  };
});
// Each word is linked to the next one.
const trails = `coffee cà phê, cup cái tách, kitchen nhà bếp, house ngôi nhà, family gia đình
rain mưa, umbrella ô, bag túi, school trường, teacher giáo viên
sun mặt trời, summer mùa hè, beach bãi biển, fish cá, dinner bữa tối
egg trứng, chicken gà, farm nông trại, farmer nông dân, hat mũ
money tiền, bank ngân hàng, card thẻ, shop cửa hàng, clothes quần áo
phone điện thoại, call cuộc gọi, friend bạn bè, party bữa tiệc, cake bánh
plane máy bay, airport sân bay, ticket vé, trip chuyến đi, hotel khách sạn
sick ốm, doctor bác sĩ, hospital bệnh viện, bed giường, sleep ngủ
tree cây, paper giấy, book sách, library thư viện, student học sinh
milk sữa, cow bò, grass cỏ, garden khu vườn, flower hoa`;
export type Trail = Card & { words: { text: string; meaning: string }[] };
export const chains: Trail[] = trails.split("\n").map((line) => {
  const words = line.split(", ").map((item) => ({
    text: item.slice(0, item.indexOf(" ")),
    meaning: item.slice(item.indexOf(" ") + 1),
  }));
  const [first, last] = [words[0], words[words.length - 1]];
  return {
    id: "chain:" + first.text,
    text: words.map((w) => w.text).join(" → "),
    meaning: "từ " + first.meaning + " tới " + last.meaning,
    words,
  };
});

import { shuffle, type Card } from "../game";
export const times = {
  past: "Quá khứ",
  now: "Hiện tại",
  next: "Tương lai",
} as const;
export type Time = keyof typeof times;
// verb | verb with -s | past | rest | nghĩa
const actions = `go|goes|went|to school|đi học
eat|eats|ate|noodles|ăn mì
play|plays|played|football|chơi bóng đá
watch|watches|watched|a movie|xem phim
buy|buys|bought|fresh fruit|mua trái cây tươi
write|writes|wrote|a letter|viết một lá thư
visit|visits|visited|the museum|tham quan bảo tàng
cook|cooks|cooked|dinner|nấu bữa tối
read|reads|read|a story|đọc truyện
meet|meets|met|a friend|gặp một người bạn
drink|drinks|drank|green tea|uống trà xanh
clean|cleans|cleaned|the house|dọn nhà
take|takes|took|the bus|đi xe buýt
drive|drives|drove|to work|lái xe đi làm`
  .split("\n")
  .map((line) => line.split("|"))
  // "read" looks the same in the past, so the lever would not matter.
  .filter(([base, , past]) => base !== past);
const people = [
  ["I", "tôi"],
  ["She", "cô ấy"],
  ["They", "họ"],
  ["My father", "bố tôi"],
];
const moments: Record<Time, string[][]> = {
  past: [
    ["yesterday", "hôm qua"],
    ["last week", "tuần trước"],
    ["two days ago", "hai ngày trước"],
  ],
  now: [
    ["every day", "mỗi ngày"],
    ["every Monday", "thứ hai hằng tuần"],
  ],
  next: [
    ["tomorrow", "ngày mai"],
    ["next week", "tuần sau"],
    ["next Monday", "thứ hai tới"],
  ],
};
export type Tensed = Card & {
  when: string;
  time: Time;
  who: string;
  forms: Record<Time, string>;
  rest: string;
};
/** Six sentences, two for each time. */
export function timeline(): Tensed[] {
  const chosen = shuffle(actions);
  return shuffle(
    (["past", "now", "next"] as const).flatMap((time) => [time, time]),
  ).map((time, i) => {
    const [base, third, past, rest, does] = chosen[i];
    const [[who, whoVi]] = shuffle(people);
    const [[when, whenVi]] = shuffle(moments[time]);
    const forms = {
      past,
      now: /^(I|They)$/.test(who) ? base : third,
      next: "will " + base,
    };
    const lead = whenVi[0].toUpperCase() + whenVi.slice(1);
    return {
      id: "tense:" + i + base,
      text: [who, forms[time], rest, when].join(" ") + ".",
      meaning:
        lead + " " + whoVi + (time === "next" ? " sẽ " : " ") + does + ".",
      when,
      time,
      who,
      forms,
      rest,
    };
  });
}

import type { Card } from "../game";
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
  // "read" looks the same in the past, so nobody could sort it.
  .filter(([base, , past]) => base !== past);
export const verbs: (Card & { forms: Record<Time, string> })[] = actions.map(
  ([base, third, past, rest, does]) => ({
    id: "verb:" + base,
    text: base + " " + rest,
    meaning: does,
    forms: {
      past: past + " " + rest,
      now: third + " " + rest,
      next: "will " + base + " " + rest,
    },
  }),
);

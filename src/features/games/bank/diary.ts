import { shuffle, type Card } from "../game";
/** Hours from eight to three, as they are said at work. */
export const hours = [
  ["8:00", "eight", "8 giờ"],
  ["9:00", "nine", "9 giờ"],
  ["10:00", "ten", "10 giờ"],
  ["11:00", "eleven", "11 giờ"],
  ["12:00", "noon", "12 giờ trưa"],
  ["1:00", "one", "1 giờ chiều"],
  ["2:00", "two", "2 giờ chiều"],
  ["3:00", "three", "3 giờ chiều"],
];
export const rooms = 3;
const titles = `staff training|buổi đào tạo nhân viên
sales meeting|cuộc họp bán hàng
job interview|buổi phỏng vấn
English class|lớp tiếng Anh
team lunch|bữa trưa của nhóm
budget meeting|cuộc họp ngân sách
birthday party|tiệc sinh nhật
safety talk|buổi nói về an toàn
design review|buổi xem thiết kế
customer visit|buổi khách đến thăm
photo session|buổi chụp ảnh
book club|câu lạc bộ sách
video call|cuộc gọi video
product test|buổi thử sản phẩm
yoga class|lớp yoga
farewell party|tiệc chia tay`
  .split("\n")
  .map((line) => {
    const [text, vi] = line.split("|");
    return { text, vi };
  });
export type Spot = { hour: number; room: number };
export type Plan = Spot & { text: string; vi: string };
/** One tap on the diary answers a mail: a free place, or a plan to drop. */
export type Mail = Card & {
  ok: (at: Spot) => boolean;
  apply: (day: Plan[], at: Spot) => Plan[];
};
export const on = (day: Plan[], { hour, room }: Spot) =>
  day.find((p) => p.hour === hour && p.room === room);
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const at = (h: number) => hours[h][1] + (h === 4 ? "" : " o'clock");
const every = hours.flatMap((_, hour) =>
  Array.from({ length: rooms }, (_, i): Spot => ({ hour, room: i + 1 })),
);
type Draft = [text: string, vi: string, ok: (at: Spot) => boolean];
const is = (a: Spot) => (b: Spot) => a.hour === b.hour && a.room === b.room;
/** Writes a mail that has at least one right place in this diary. */
export function mail(day: Plan[]): Mail {
  const free = shuffle(every.filter((s) => !on(day, s)));
  const old = shuffle(day);
  const fresh = pick(titles.filter((t) => !day.some((p) => p.text === t.text)));
  const book = ([text, vi, ok]: Draft): Mail => ({
    id: "mail:" + text,
    text,
    meaning: vi,
    ok: (s) => !on(day, s) && ok(s),
    apply: (d, s) => [...d, { ...fresh, ...s }],
  });
  const [spot] = free;
  const { hour, room } = spot;
  const say = "the " + fresh.text;
  const plain = () =>
    book(
      pick<Draft>([
        [
          `Please book Room ${room} at ${at(hour)} for ${say}.`,
          `Đặt phòng ${room} lúc ${hours[hour][2]} cho ${fresh.vi}.`,
          is(spot),
        ],
        [
          `${say[0].toUpperCase() + say.slice(1)} starts at ${at(hour)} in Room ${room}.`,
          `${fresh.vi} bắt đầu lúc ${hours[hour][2]} ở phòng ${room}.`,
          is(spot),
        ],
        [
          `Can we use Room ${room} for ${say}? We will arrive at ${at(hour)}.`,
          `Dùng phòng ${room} cho ${fresh.vi}, họ đến lúc ${hours[hour][2]}.`,
          is(spot),
        ],
      ]),
    );
  /** Mails about a plan that is already there. */
  const linked: (() => Mail | undefined)[] = [
    () => {
      const near = old.flatMap((p) =>
        free
          .filter(
            (s) => s.room === p.room && [1, 2, -1].includes(s.hour - p.hour),
          )
          .map((s) => ({ p, s })),
      );
      if (!near.length) return;
      const { p, s } = pick(near);
      const gap = s.hour - p.hour;
      const when =
        gap === 1
          ? ["one hour after", "sau"]
          : gap === 2
            ? ["two hours after", "2 tiếng sau"]
            : ["one hour before", "1 tiếng trước"];
      return book([
        `Put ${say} in the same room as the ${p.text}, ${when[0]} it starts.`,
        `Xếp ${fresh.vi} cùng phòng với ${p.vi}, ${gap === 1 ? "1 tiếng " : ""}${when[1]} giờ bắt đầu của nó.`,
        is(s),
      ]);
    },
    () => {
      const open = free.filter((s) => s.hour === hour);
      if (open.length === rooms) return;
      return book([
        `We need any free room at ${at(hour)} for ${say}.`,
        `Cần phòng trống bất kỳ lúc ${hours[hour][2]} cho ${fresh.vi}.`,
        (s) => s.hour === hour,
      ]);
    },
    () => {
      const open = free
        .filter((s) => s.room === room)
        .sort((a, b) => a.hour - b.hour);
      const late = Math.random() < 0.5;
      const s = late ? open[open.length - 1] : open[0];
      return book([
        `Find the ${late ? "last" : "first"} free hour in Room ${room} for ${say}.`,
        `Tìm giờ trống ${late ? "muộn" : "sớm"} nhất ở phòng ${room} cho ${fresh.vi}.`,
        is(s),
      ]);
    },
    () => {
      const p = old[0];
      const to = free.filter((s) => s.room === p.room);
      if (!to.length) return;
      const s = pick(to);
      const late = s.hour > p.hour;
      return {
        ...book([
          `The ${p.text} is ${late ? "delayed until" : "moved up to"} ${at(s.hour)}. The room is the same.`,
          `${p.vi} ${late ? "lùi" : "dời sớm"} tới ${hours[s.hour][2]}, vẫn phòng cũ.`,
          is(s),
        ]),
        apply: (d, to) => d.map((o) => (o === p ? { ...o, ...to } : o)),
      };
    },
    () => {
      const p = old[0];
      const to = free.filter((s) => s.hour === p.hour);
      if (!to.length) return;
      const s = pick(to);
      return {
        ...book([
          `Room ${p.room} is too noisy. Move the ${p.text} to Room ${s.room} at the same time.`,
          `Phòng ${p.room} ồn quá. Chuyển ${p.vi} sang phòng ${s.room}, cùng giờ.`,
          is(s),
        ]),
        apply: (d, to) => d.map((o) => (o === p ? { ...o, ...to } : o)),
      };
    },
    () => {
      const p = old[0];
      const text = pick([
        `Bad news: the ${p.text} is cancelled.`,
        `We don't need the ${p.text} any more. Please take it off the list.`,
        `The speaker is sick, so there is no ${p.text} today.`,
      ]);
      return {
        id: "mail:" + text,
        text,
        meaning: `Hủy ${p.vi}.`,
        ok: is(p),
        apply: (d) => d.filter((o) => o !== p),
      };
    },
  ];
  // A full diary has to lose plans, and an empty one has to get some.
  if (day.length > 14) return linked[5]()!;
  if (day.length < 3 || Math.random() < 0.3) return plain();
  return pick(linked)() ?? plain();
}

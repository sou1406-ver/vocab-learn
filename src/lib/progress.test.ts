import { expect, test } from "vitest";
import type { Progress } from "../data/types";
import type { Row } from "../data/load";
import { boxes, counts, forgotten, recent, weeks } from "./progress";
const p = (senseId: string, date: string, box = 0, lapses = 0): Progress => ({
  senseId,
  state: box ? "learning" : "seen",
  firstSeen: { date },
  ...(box && { recall: { box, due: date, lastReviewed: date, lapses } }),
});
const history = Object.fromEntries(
  [
    p("en:look#v1", "2026-12-20", 5),
    p("en:look#n1", "2026-12-21"),
    p("en:see#v1", "2026-12-21", 2, 3),
    p("en:new#adj1", "2026-12-22"),
  ].map((x) => [x.senseId, x]),
);
const rows = ["look", "see", "new"].map(
  (text) => ({ id: "en:" + text, text }) as Row,
);
test("counts each word once by its best sense", () => {
  expect(counts(history)).toEqual({ known: 1, learning: 1, seen: 1 });
  expect(counts({})).toEqual({ known: 0, learning: 0, seen: 0 });
});
test("puts senses in their review box", () => {
  expect(boxes(history).map((b) => b.count)).toEqual([0, 1, 0, 0, 1, 0]);
});
test("starts weeks on Monday in Vietnam time", () => {
  // 18:00 UTC on Sunday is already Monday in Vietnam.
  const got = weeks(history, 2, new Date("2026-12-20T18:00:00Z"));
  expect(got).toEqual([
    { start: "2026-12-14", count: 1 },
    { start: "2026-12-21", count: 3 },
  ]);
});
test("lists recent and often forgotten words once", () => {
  expect(recent(history, rows, 3).map((x) => x.row.text)).toEqual([
    "new",
    "look",
    "see",
  ]);
  expect(forgotten(history, rows, 3).map((x) => x.row.text)).toEqual(["see"]);
});

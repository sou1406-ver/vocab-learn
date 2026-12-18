import { it, expect } from "vitest";
import { encounter, grade, eligible } from "./srs";
import { day } from "./date";
import type { Word, Sense } from "../data/types";
it("rolls over at midnight in Vietnam", () => {
  const before = new Date("2026-12-31T16:59:59.999Z");
  expect(day(before)).toBe("2026-12-31");
  expect(grade(encounter("a"), "recall", true, before).recall?.due).toBe(
    "2027-01-01",
  );
  expect(day(new Date(+before + 1))).toBe("2027-01-01");
});
it("tracks the two skills separately and demotes on a lapse", () => {
  let p = encounter("a");
  expect(p.state).toBe("seen");
  const at = new Date("2026-01-01T00:00Z");
  for (const n of [1, 3, 7, 14, 30, 60, 60]) {
    p = grade(p, "recognize", true, at);
    expect(p.recognize?.due).toBe(day(at, n));
  }
  expect(p.recognize?.box).toBe(6);
  expect(p.recall).toBeUndefined();
  expect(p.state).toBe("learning");
  for (let i = 0; i < 5; i++) p = grade(p, "recall", true);
  expect(p.state).toBe("stable");
  p = grade(p, "recall", false);
  expect(p.recall).toMatchObject({ box: 4, lapses: 1 });
  expect(p.state).toBe("learning");
  expect(p.recognize?.box).toBe(6);
  expect(grade(encounter("b"), "recall", false).recall?.box).toBe(1);
});
it("requires a learned head and excludes function words", () => {
  const s = { unlockAfter: "head", learnable: true } as Sense;
  const h = { head: encounter("head") };
  expect(eligible({} as Word, s, h)).toBe(false);
  h.head = grade(h.head, "recall", true);
  expect(eligible({} as Word, s, h)).toBe(true);
  expect(eligible({ isFunctionWord: true } as Word, s, h)).toBe(false);
});

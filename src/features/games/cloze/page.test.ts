import { expect, it } from "vitest";
import { frames } from "../bank/frames";
import { best, line } from "../arcade/lines";
import { book, fuel, spot } from "./page";
const lines = [
  "Is this the way to the station?",
  "I'm fine.",
  "He runs a shop.",
];
const cards = lines.map((text) => ({ id: text, text, meaning: "" }));
it("burns only words that can be written back", () => {
  const next = book(cards, cards, frames);
  for (let n = 0; n < 40; n++) {
    const page = next();
    expect(page.lines).toHaveLength(4);
    const left = fuel(page, []);
    expect(left.length).toBeGreaterThan(5);
    for (const s of left) {
      const { word, fits } = page.lines[Math.floor(s / 100)].tokens[s % 100];
      expect(fits).toContain(word.toLowerCase());
    }
    expect(fuel(page, [left[0]])).not.toContain(left[0]);
  }
  expect(spot(2, 7)).toBe(207);
});
it("rivals finish the line that is closest to done", () => {
  const on = [4, 5, 7];
  expect(best((i) => on.includes(i))).toBe(6);
  expect(line((i) => [...on, 6].includes(i))).toEqual([4, 5, 6, 7]);
});

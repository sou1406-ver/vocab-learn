import { expect, it } from "vitest";
import { claims } from "../bank/claims";
import { collocations, verbs } from "../bank/collocations";
import { slips } from "../bank/errors";
import { families } from "../bank/families";
import { frames } from "../bank/frames";
import { chains, walks } from "../bank/mazes";
import { timeline } from "../bank/tenses";
import { cells, layout } from "../letters/layout";
import { crossing } from "../letters/Crossword";
import { follow } from "./Relay";
it("marks the wrong word of every sentence", () => {
  for (const s of slips) {
    const fixed = s.words.join(" ").split(" ");
    expect(fixed.length, s.text).toBeGreaterThan(2);
    expect(s.words[s.at], s.text).toBeTruthy();
    expect(s.text).toContain(s.right);
    expect(s.meaning.length, s.text).toBeGreaterThan(5);
  }
});
it("has complete banks without repeated ids", () => {
  for (const bank of [collocations, families, frames, walks, chains]) {
    expect(new Set(bank.map((c) => c.id)).size).toBe(bank.length);
    for (const c of bank) expect(c.meaning, c.id).toBeTruthy();
  }
  for (const c of collocations) expect(verbs).toContain(c.verb);
  for (const f of families)
    expect(new Set(Object.values(f.forms)).size).toBe(3);
  for (const f of frames) expect(f.fits.length).toBeGreaterThan(3);
  for (const c of chains) expect(c.words).toHaveLength(5);
  for (const w of walks)
    for (const step of w.steps) expect([1, 3], w.text).toContain(step.length);
});
it("tells true and false things about each episode", () => {
  for (const list of Object.values(claims)) {
    expect(list!.length).toBeGreaterThanOrEqual(8);
    const right = list!.filter((c) => c.truth).length;
    expect(Math.abs(right - list!.length / 2)).toBeLessThanOrEqual(1);
  }
});
it("builds sentences in three tenses", () => {
  const round = timeline();
  expect(
    round
      .map((t) => t.time)
      .sort()
      .join(),
  ).toBe("next,next,now,now,past,past");
  for (const t of round) expect(new Set(Object.values(t.forms)).size).toBe(3);
});
it("crosses words only where letters agree", () => {
  const words = ["thing", "think", "want", "little", "find", "home", "name"];
  const pool = words.map((text) => ({ id: text, text, meaning: text }));
  const cards = crossing(pool, 5);
  expect(cards).toHaveLength(5);
  const placed = layout(cards.map((c) => c.text));
  expect(placed.map((p) => p.text)).toEqual(cards.map((c) => c.text));
  const grid = new Map<string, string>();
  for (const { x, y, l } of placed.flatMap(cells)) {
    expect(grid.get(x + "," + y) ?? l).toBe(l);
    grid.set(x + "," + y, l);
  }
  expect(grid.size).toBeLessThan(cards.map((c) => c.text).join("").length);
});
it("answers in a word relay with an unused word", () => {
  const pool = ["tea", "ten", "apple"].map((text) => ({
    id: text,
    text,
    meaning: text,
  }));
  expect(follow(pool, "t", ["tea"]).text).toBe("ten");
});

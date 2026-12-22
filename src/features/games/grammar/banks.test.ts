import { expect, it } from "vitest";
import { claims } from "../bank/claims";
import { collocations, verbs } from "../bank/collocations";
import { slips } from "../bank/errors";
import { families } from "../bank/families";
import { frames } from "../bank/frames";
import { chains, walks } from "../bank/mazes";
import { cells, layout } from "../letters/layout";
import { crossing } from "../letters/Crossword";
import { fits, kind, open, stuck, weak, type Chain } from "./links";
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
it("links words by their last letter, or by topic, without repeats", () => {
  const pool = ["tea", "ten", "apple", "net"].map((text) => ({
    id: text,
    text,
    meaning: text,
  }));
  const chain: Chain = {
    links: ["ten", "net"].map((text) => ({
      card: pool.find((c) => c.text === text)!,
      by: "foe",
    })),
  };
  expect(fits(chain, pool).map((c) => c.text)).toEqual(["tea"]);
  expect(kind(chain, pool).text).toBe("tea");
  const topic = open(2, pool);
  expect(topic.topic).toBeDefined();
  const texts = fits(topic, pool).map((c) => c.text);
  expect(texts.length).toBeGreaterThan(8);
  expect(texts).not.toContain(topic.links[0].card.text);
});
it("makes rare letters the rival's weak spot", () => {
  expect(stuck(0, 1)).toBe(1);
  expect(stuck(5, 1)).toBeGreaterThan(stuck(80, 1));
  expect(stuck(5, 0.4)).toBeLessThan(stuck(5, 1));
  const pool = ["axe", "eel", "egg", "elk", "gum", "gas", "key"].map(
    (text) => ({ id: text, text, meaning: "" }),
  );
  expect(weak(pool, 2)).not.toContain("e");
});

import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { Episode } from "../../data/episode";
import { marks } from "./letters/marks";
import { heard } from "./ear/dictation";
import { halves, scenes } from "./match/deal";
import { groups } from "./bank/groups";
import { couples } from "./bank/opposites";
import { advance, todays } from "./daily";
const episode = (i: number): Episode =>
  JSON.parse(readFileSync("data/episodes/s0e0" + i + ".json", "utf8"));
it("colours repeated wordle letters only as often as they occur", () => {
  expect(marks("eerie", "there")).toEqual([
    "near",
    "miss",
    "near",
    "miss",
    "hit",
  ]);
  expect(marks("look", "look")).toEqual(["hit", "hit", "hit", "hit"]);
});
it("grades dictation by words, not punctuation", () => {
  expect(heard("It's so little! And so cute!", "its so little").exact).toBe(
    false,
  );
  expect(heard("It’s a cat.", "it's a CAT").exact).toBe(true);
  expect(heard("I want a cat", "want the cat").hit).toEqual([
    false,
    true,
    false,
    true,
  ]);
});
it.each([1, 2, 3])("finds three scenes to order in episode %i", (i) => {
  const found = scenes(episode(i));
  expect(found.length).toBeGreaterThanOrEqual(3);
  for (const { lines } of found) {
    expect(lines).toHaveLength(4);
    expect(new Set(lines!.map((l) => l.en)).size).toBe(4);
  }
});
it("splits a line into two halves", () =>
  expect(halves("I think I see something.")).toEqual([
    "I think I",
    "see something.",
  ]));
it("keeps banks free of repeated words", () => {
  for (const all of [
    groups.flatMap((g) => g.words.map((w) => w.text)),
    couples.flatMap((c) => [c.text, c.other]),
  ])
    expect(all.filter((w, i) => all.indexOf(w) !== i)).toEqual([]);
  for (const g of groups)
    for (const w of g.words) expect(w.meaning.length).toBeGreaterThan(1);
  for (const c of couples) expect(c.otherMeaning.length).toBeGreaterThan(1);
});
it("picks one game a day and counts days in a row", () => {
  const ids = ["cloze", "fly", "rain", "gate", "safe", "odd"];
  expect(todays(ids, "2026-12-22")).toBe(
    todays([...ids].reverse(), "2026-12-22"),
  );
  const days = Array.from({ length: 28 }, (_, i) =>
    todays(ids, "2026-12-" + (i + 1)),
  );
  expect(new Set(days).size).toBeGreaterThan(3);
  const one = advance({}, "2026-12-22", "2026-12-21");
  expect(one.streak).toBe(1);
  expect(advance(one, "2026-12-22", "2026-12-21")).toBe(one);
  expect(advance(one, "2026-12-23", "2026-12-22").streak).toBe(2);
  expect(advance(one, "2026-12-25", "2026-12-24").streak).toBe(1);
});

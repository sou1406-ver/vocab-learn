import { expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import type { Row } from "../../data/load";
import { pile, spoil } from "./grammar/proof";
import { board, kins } from "./match/board";
import { deck, lay, size } from "./memory/decks";
import { bowl, writes } from "./spell/find";
import { claimer } from "./verdict/deal";
import { examples, stream, widen } from "./words";
const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const rows: Row[] = read("public/dictionary/index.json");
const lines = examples(
  [0, 1, 2].flatMap((n) => read("public/dictionary/" + n + ".json")),
);
const wide = widen(rows, [], {});
const all = [...wide, ...rows];
it("breaks a sentence only where it is surely wrong", () => {
  const verbs = new Set(["swim", "come", "help"]);
  expect(spoil("She has long hair.", verbs)?.slice(0, 2)).toEqual([1, "have"]);
  expect(spoil("I can swim.", verbs)?.slice(0, 2)).toEqual([2, "swimming."]);
  expect(spoil("I have two dogs.", verbs)).toBeDefined();
  expect(spoil("Come home.", verbs)).toBeUndefined();
});
it("proofreads with mistakes that can be put right", () => {
  const next = pile([...lines, ...wide], "s0e01");
  let fine = 0;
  for (let i = 0; i < 300; i++) {
    const { words, at, right } = next();
    if (at === undefined) fine++;
    else expect(words[at]).not.toBe(right);
  }
  expect(fine).toBeGreaterThan(60);
  expect(fine).toBeLessThan(160);
});
it("hides four groups that share no word", () => {
  const groups = kins(all);
  const texts = groups.flatMap((k) => k.words.map((w) => w.text));
  expect(new Set(texts).size).toBe(texts.length);
  const first = board(groups);
  expect(new Set(first.tiles.map((t) => t.text)).size).toBe(16);
  const last = first.four.map((k) => k.id);
  expect(board(groups, last).four.some((k) => last.includes(k.id))).toBe(false);
});
it("fills a bowl whose letters write every wanted word", () => {
  const words = stream(wide);
  for (let i = 0; i < 40; i++) {
    const { letters, wanted } = bowl(words, all);
    const texts = wanted.map((c) => c.text);
    expect(new Set(texts).size).toBe(texts.length);
    expect(wanted.length).toBeGreaterThan(3);
    for (const t of texts) expect(writes(letters.join(""), t)).toBe(true);
  }
});
it("deals a table of pairs for every level", () => {
  vi.stubGlobal("window", {});
  const words = stream(wide);
  for (let level = 0; level < 12; level++) {
    const now = deck(level, words, [...wide, ...lines]);
    expect(now.pairs).toHaveLength(size(level));
    expect(new Set(now.pairs.map((p) => p.card.id)).size).toBe(size(level));
    expect(lay(now, 4)).toHaveLength(2 * size(level));
  }
});
it("claims both true and false things of every kind", () => {
  const next = claimer(stream(wide), wide, "s0e01");
  const many = Array.from({ length: 400 }, next);
  expect(new Set(many.map((s) => s.ask)).size).toBe(4);
  const yes = many.filter((s) => s.truth).length;
  expect(yes).toBeGreaterThan(120);
  expect(yes).toBeLessThan(280);
  for (const s of many)
    if (!s.truth && s.fix.includes(" · "))
      expect(s.fix).not.toBe(s.text + " · " + s.claim);
});

import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import type { Episode } from "../../data/episode";
import type { Dictionary } from "../../data/types";
import { playable } from "./game";
import { examples, widen } from "./words";
import { groupNames, mains, modes } from "./modes";
const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const d: Dictionary = read("data/dictionary/dictionary.json");
const words = new Map(d.words.map((w) => [w.id, w]));
const dict = Object.fromEntries(
  d.senses.map((sense) => [
    sense.id,
    { sense, word: words.get(sense.wordId)! },
  ]),
);
const rows = read("public/dictionary/index.json");
const lines = examples(
  [0, 1, 2].flatMap((n) => read("public/dictionary/" + n + ".json")),
);
it.each([1, 2, 3])("has enough cards for every game in episode %i", (i) => {
  const e: Episode = read("data/episodes/s0e0" + i + ".json");
  const pool = playable(e, dict, {});
  const wide = widen(rows, pool, {});
  for (const m of modes) {
    const from = m.pool?.({ e, rows, words: pool, wide, lines }) ?? pool;
    expect(from.length, m.id).toBeGreaterThanOrEqual(m.size);
    expect((m.draw?.(from) ?? from).length, m.id).toBeGreaterThanOrEqual(
      m.size,
    );
  }
});
it("leads every merged game to one that is still there", () => {
  const was = modes.flatMap((m) => m.was ?? []);
  expect(new Set(was).size).toBe(was.length);
  expect(was.filter((id) => modes.some((m) => m.id === id))).toEqual([]);
});
it("gives every game its own id and icon", () => {
  expect(new Set(modes.map((m) => m.id)).size).toBe(modes.length);
  for (const m of modes)
    expect(existsSync("public/games/" + m.id + ".webp"), m.id).toBe(true);
});
it("has eight main games and no empty group", () => {
  expect(mains).toHaveLength(8);
  for (const group of Object.keys(groupNames))
    expect(modes.filter((m) => m.group === group).length).toBeGreaterThan(3);
});

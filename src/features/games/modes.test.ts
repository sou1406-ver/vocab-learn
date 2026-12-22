import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import type { Episode } from "../../data/episode";
import type { Dictionary } from "../../data/types";
import { playable } from "./game";
import { modes } from "./modes";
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
it.each([1, 2, 3])("has enough cards for every game in episode %i", (i) => {
  const e: Episode = read("data/episodes/s0e0" + i + ".json");
  const pool = playable(e, dict, {});
  for (const m of modes) {
    const from = m.pool?.({ e, rows, words: pool }) ?? pool;
    expect(from.length, m.id).toBeGreaterThanOrEqual(m.size);
    expect((m.draw?.(from) ?? from).length, m.id).toBeGreaterThanOrEqual(
      m.size,
    );
  }
});
it("gives every game its own id and icon", () => {
  expect(new Set(modes.map((m) => m.id)).size).toBe(modes.length);
  for (const m of modes)
    expect(existsSync("public/games/" + m.id + ".webp"), m.id).toBe(true);
});

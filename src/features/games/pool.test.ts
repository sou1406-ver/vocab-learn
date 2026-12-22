import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { Row } from "../../data/load";
import { encounter } from "../../lib/srs";
import type { Card } from "./game";
import { drop, refill, rule, wanted } from "./catch/rules";
import { clash, decoys, examples, remark, stream, widen } from "./words";
const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const rows: Row[] = read("public/dictionary/index.json");
const own: Card[] = [
  { id: "en:look#v1", text: "look", meaning: "nhìn" },
  { id: "en:home#n1", text: "home", meaning: "nhà", due: true },
];
const pool = widen(rows, own, {});
it("opens far more words than the episode has, common ones first", () => {
  expect(pool.length).toBeGreaterThan(300);
  expect(pool.find((c) => c.text === "home")?.tier).toBe("due");
  expect(pool.find((c) => c.text === "look")?.id).toBe("en:look#v1");
  expect(pool.filter((c) => c.tier === "new")).toHaveLength(300);
  expect(new Set(pool.map((c) => c.text)).size).toBe(pool.length);
});
it("reaches further once words are known and brings missed ones back", () => {
  const some = pool.slice(0, 40);
  let went = {};
  for (let i = 0; i < 4; i++) went = remark(went, some, i < 3 ? [] : [some[0]]);
  const next = widen(
    rows,
    own,
    { "en:zone#n1": encounter("en:zone#n1") },
    went,
  );
  expect(next.length).toBeGreaterThan(pool.length + 60);
  expect(next.find((c) => c.text === some[0].text)?.tier).toBe("due");
  expect(next.find((c) => c.text === some[1].text)?.tier).toBe("known");
  expect(next.find((c) => c.text === "zone")?.tier).toBe("due");
});
it("never repeats a word at once and returns a missed one soon", () => {
  const words = stream(pool);
  const first = words.next();
  words.again(first);
  const next = Array.from({ length: 60 }, () => words.next().id);
  expect(next.slice(0, 2)).not.toContain(first.id);
  expect(next.slice(2, 4)).toContain(first.id);
  next.forEach((id, i) => expect(next[i + 1]).not.toBe(id));
  expect(new Set(next).size).toBeGreaterThan(35);
});
it("gives wrong answers that could not be right", () => {
  for (const c of pool)
    for (const d of decoys(c, pool, 3)) expect(clash(c, d)).toBe(false);
});
it("rains words that are clearly right or wrong for the wave", () => {
  const words = stream(pool);
  for (let turn = 0; turn < 8; turn++) {
    let now = rule(turn, words);
    let right = 0;
    for (let i = 0; i < 60; i++) {
      const c = drop(now, pool, [])!;
      if (!wanted(now, c)) continue;
      right++;
      now = refill(now, c, words, []);
    }
    expect(right).toBeGreaterThan(15);
    if ("list" in now) expect(now.list).toHaveLength(3);
  }
});
it("cuts example sentences at their word", () => {
  const lines = examples(read("public/dictionary/0.json"));
  expect(lines.length).toBeGreaterThan(150);
  for (const { cue, sentence } of lines)
    if (cue) expect(cue.before + cue.form + cue.after).toBe(sentence!.en);
});

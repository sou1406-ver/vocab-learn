import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import type { Row } from "../../../data/load";
import { walks } from "../bank/mazes";
import { build } from "../order/run";
import { widen } from "../words";
import { stage } from "./sorting";
import { beats, measure } from "./stress";
it("finds the strong syllable", () => {
  expect(beats("/ˈdætə/")).toEqual({ size: 2, strong: 0 });
  expect(beats("/kəmˈpjutɝ/")).toEqual({ size: 3, strong: 1 });
  expect(beats("/aɪˈdiə/")).toEqual({ size: 3, strong: 1 });
  expect(beats("/ˌɪntɝˈnæʃənəɫ/")).toEqual({ size: 5, strong: 2 });
});
it("has plenty of words to drum at the first level", () => {
  const rows: Row[] = JSON.parse(
    readFileSync("public/dictionary/index.json", "utf8"),
  );
  const bars = widen(rows, [], {}).flatMap((c) => measure(c) ?? []);
  expect(bars.length).toBeGreaterThan(60);
  for (const b of bars) expect(b.strong).toBeLessThan(b.size);
});
it("sorts every box into a bin that is there", () => {
  for (let turn = 0; turn < 6; turn++) {
    const { bins, boxes } = stage(turn);
    expect(bins).toHaveLength(3);
    expect(new Set(boxes.map((b) => b.card.id)).size).toBe(boxes.length);
    for (const b of boxes) expect(bins.map((x) => x.id)).toContain(b.bin);
    // The same words in two bins could not be told apart.
    const spots = new Map<string, string>();
    for (const { card, bin } of boxes) {
      expect(spots.get(card.text) ?? bin, card.text).toBe(bin);
      spots.set(card.text, bin);
    }
  }
});
it("offers the right plank among three different ones", () => {
  const plain = { id: "a", text: "I want to go home now.", meaning: "" };
  for (const card of [plain, ...walks]) {
    const { planks, pile } = build(card, ["time", "good", "see"]);
    const words = planks.join(" ");
    expect(card.text.replace(/ (?=[.?!])/g, "")).toContain(planks[0]);
    if (card === plain) expect(words).toBe(card.text);
    const real = pile.filter((t) => !t.trap).map((t) => t.word);
    expect(real.sort()).toEqual([...planks].sort());
    const traps = pile.filter((t) => t.trap);
    expect(traps).toHaveLength(2);
    for (const { word } of traps) expect(planks).not.toContain(word);
  }
});

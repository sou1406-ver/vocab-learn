import { expect, it } from "vitest";
import {
  add,
  bag,
  bare,
  empty,
  ghost,
  hold,
  kinds,
  land,
  move,
  punish,
  spin,
  squares,
  tall,
  tray,
  wide,
  type Cell,
  type Well,
} from "./blocks";
const filled = (gap: number): Cell[] =>
  Array.from({ length: wide }, (_, x) => (x === gap ? undefined : "O"));
const floorOf = (...rows: Cell[][]): Well => {
  const well = empty();
  well.cells.splice(tall - rows.length, rows.length, ...rows);
  return well;
};
it("keeps four squares in every turn and stays inside the walls", () => {
  for (const kind of kinds)
    for (let turn = 0; turn < 4; turn++)
      expect(new Set(squares({ kind, turn }).map(String)).size).toBe(4);
  for (const kind of kinds) {
    let well = add(empty(), { kind });
    for (let i = 0; i < 12; i++) well = spin(move(well, i < 6 ? -1 : 1));
    expect(ghost(well)).toBeDefined();
  }
});
it("clears a full row with an upright I", () => {
  let well = add(floorOf(filled(9), filled(9)), { kind: "I" });
  well = spin(well);
  for (let i = 0; i < 9; i++) well = move(well, 1);
  const { well: after, full } = land(well);
  expect(full).toEqual([tall - 2, tall - 1]);
  expect(after.lines).toBe(2);
  expect(after.cells.flat().filter(Boolean)).toHaveLength(2);
  expect(after.lost).toBeFalsy();
});
it("a gold block blows up unfinished rows", () => {
  const well = add(floorOf(["stone", ...filled(9).slice(1, 3)]), {
    kind: "O",
    gold: true,
  });
  const { full, well: after } = land(move(well, 2));
  expect(full).toEqual([tall - 2, tall - 1]);
  expect(after.cells.flat().some(Boolean)).toBe(false);
});
it("raises stone until the well is full", () => {
  let well = empty();
  for (let i = 0; i < tall; i++) {
    expect(well.lost).toBeFalsy();
    well = punish(well);
  }
  expect(punish(well).lost).toBe(true);
});
it("holds one block at a time", () => {
  const start = add(add(empty(), { kind: "T" }), { kind: "I" });
  const once = hold(start);
  expect([once.held?.kind, once.piece?.kind]).toEqual(["T", "I"]);
  expect(hold(once)).toBe(once);
  expect(hold(add(empty(), { kind: "T" })).piece?.kind).toBe("T");
});
it("shows every word of the sentence and a few that do not belong", () => {
  const texts = [
    "This is very important.",
    "I really like that song.",
    "Come home.",
  ];
  const pool = texts.map((text) => ({ id: text, text, meaning: "" }));
  const pull = bag();
  for (const text of texts) {
    const words = text.split(" ").map(bare);
    const all = tray(text.split(" "), pool, pull).map((o) => o.word);
    expect(all).toHaveLength(words.length + 2);
    for (const w of words) expect(all).toContain(w);
    expect(new Set(all).size).toBe(all.length);
  }
});

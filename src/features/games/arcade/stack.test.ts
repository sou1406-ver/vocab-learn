import { expect, it } from "vitest";
import { floor, height, land, open, swap, type Goal, type Well } from "./stack";
const lines = [
  "What is it?",
  "I like you.",
  "This is good.",
  "Come home now.",
  "I need some help.",
  "She has long hair.",
  "We won the game.",
  "Give me the key.",
  "Can I come with you?",
  "I will see you soon.",
  "This is a big house.",
];
let n = 0;
const goal = (text: string): Goal => ({
  card: { id: text, text, meaning: "" },
  words: text.split(" "),
});
const draw = (columns: number, goals: Goal[]) => {
  const fit = lines.filter(
    (l) =>
      l.split(" ").length === columns && !goals.some((g) => g.card.text === l),
  );
  return goal(fit[n++ % fit.length]);
};
/** Lays every block where it belongs, holding the ones that would clash. */
function play(start: Well, rounds: number) {
  let well = start;
  let broken = 0;
  for (let i = 0; i < rounds; i++) {
    const spots = Array.from({ length: well.columns }, (_, column) => column);
    const good = spots.find((column) => {
      const { broken, cleared, well: next } = land({ ...well, column }, draw);
      return !broken && (cleared || next.rows.length > 0);
    });
    if (good === undefined) {
      const other = swap(well);
      if (other === well)
        throw Error(
          "stuck " +
            JSON.stringify({
              ...well,
              goals: well.goals.map((g) => g.words.join(" ")),
            }),
        );
      well = other;
      continue;
    }
    const done = land({ ...well, column: good }, draw);
    if (done.broken) broken++;
    well = done.well;
  }
  return { well, broken };
}
it("can always be played on without a mistake", () => {
  for (let game = 0; game < 60; game++) {
    const { well, broken } = play(open(draw), 120);
    expect(broken).toBe(0);
    expect(well.cleared).toBeGreaterThan(12);
    expect(well.columns).toBe(5);
    expect(well.lost).toBe(false);
  }
});
it("turns a wrong row into a stone and gives the words back", () => {
  const first = goal("I like you.");
  const well: Well = {
    columns: 3,
    goals: [first],
    rows: [["I", undefined, undefined]],
    stones: 0,
    queue: ["like"],
    falling: "you.",
    column: 1,
    y: 0,
    cleared: 0,
    lost: false,
  };
  const { well: after, broken } = land(well, draw);
  expect(broken).toBe(first);
  expect(after.stones).toBe(1);
  expect(after.rows).toEqual([]);
  expect([after.falling, ...after.queue].slice().sort()).toEqual(
    expect.arrayContaining(["I", "like", "you."]),
  );
  expect(floor(after, 0)).toBe(height - 2);
});
it("clears a whole sentence together with a stone", () => {
  const well: Well = {
    columns: 3,
    goals: [goal("I like you.")],
    rows: [["I", undefined, "you."]],
    stones: 2,
    queue: [],
    falling: "like",
    column: 1,
    y: 0,
    cleared: 0,
    lost: false,
  };
  const { well: after, cleared } = land(well, draw);
  expect(cleared?.card.text).toBe("I like you.");
  expect([after.stones, after.cleared, after.rows.length]).toEqual([1, 1, 0]);
});
it("is lost when the stones reach the top", () => {
  const well = { ...open(draw), stones: height - 1, column: 0 };
  const wrong = { ...well, falling: "zzz" };
  expect(land(wrong, draw).well.lost).toBe(true);
});

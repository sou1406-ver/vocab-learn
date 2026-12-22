import { expect, it } from "vitest";
import { line } from "./lines";
import { serve, step, type Snake } from "./moves";
import { extras, groups } from "../bank/groups";
it("finds rows, columns and diagonals on the bingo board", () => {
  const has = (cells: number[]) => line((i) => cells.includes(i));
  expect(has([4, 5, 6, 7])).toBeTruthy();
  expect(has([1, 5, 9, 13])).toBeTruthy();
  expect(has([3, 6, 9, 12])).toBeTruthy();
  expect(has([3, 4, 5, 6])).toBeUndefined();
});
it("grows the snake on the next letter and stops it on a wrong one", () => {
  const start: Snake = {
    body: [
      { x: 9, y: 5 },
      { x: 8, y: 5 },
    ],
    eaten: 0,
    food: [
      { x: 0, y: 5, letter: "c" },
      { x: 9, y: 4, letter: "z" },
    ],
  };
  const right = step(start, { x: 1, y: 0 }, "cat");
  expect(right.snake.body).toHaveLength(3);
  const letters = right.snake.food.map((f) => f.letter);
  expect(letters).toEqual(expect.arrayContaining(["a", "t", "z"]));
  expect([right.crash, right.won]).toEqual([false, false]);
  expect(step(start, { x: 0, y: -1 }, "cat").crash).toBe(true);
  expect(step(start, { x: 1, y: 0 }, "c").won).toBe(true);
  expect(
    new Set(serve("cat", 0, start.body).map((f) => f.x + ":" + f.y)).size,
  ).toBe(5);
});
it("knows more words of every topic than it shows", () => {
  for (const g of groups) expect(extras(g).length).toBeGreaterThan(8);
});

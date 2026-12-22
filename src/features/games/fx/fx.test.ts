import { expect, it } from "vitest";
import { climb } from "./fx";
import { lasts, sounds, type Sound } from "./sound";
it("keeps every sound short enough not to cover a voice", () => {
  for (const name of Object.keys(sounds) as Sound[])
    expect(lasts(name), name).toBeLessThan(0.75);
});
it("raises the right sound with the combo, up to a limit", () => {
  expect(climb(1)).toBe(0);
  expect(climb(3)).toBeGreaterThan(climb(2));
  expect(climb(50)).toBe(climb(6));
});

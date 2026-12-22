import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { picture, words } from "./pictures";
test("has a file for every listed word", () => {
  for (const word of words)
    expect(existsSync("public" + picture(`en:${word}#n1`)), word).toBe(true);
  expect(existsSync("public" + picture("en:bike#n1"))).toBe(true);
});
test("shows a picture for the first noun sense only", () => {
  expect(picture("en:bank#n1")).toBe("/objects/bank.webp");
  expect(picture("en:bank#n2")).toBeUndefined();
  expect(picture("en:water#v1")).toBeUndefined();
  expect(picture("en:idea#n1")).toBeUndefined();
});

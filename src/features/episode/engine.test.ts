import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  backgroundUrl,
  paths,
  route,
  normalize,
  restore,
  start,
  matches,
  unlocked,
  type Listing,
} from "./engine";
import type { Episode } from "../../data/episode";
const read = (file: string) =>
  JSON.parse(readFileSync("data/episodes/" + file + ".json", "utf8"));
const list: Listing[] = read("index");
const e: Episode = read("s0e02");
it("visits exactly one branch, follows chained goto and rejoins", () => {
  const all = [...paths(e)];
  expect(all).toHaveLength(2);
  expect(all.map((path) => path.filter((n) => !("type" in n)).length)).toEqual([
    23, 24,
  ]);
  const ids = route(e, { ...start(e), choices: { b01: 1 } }).map((n) => n.id);
  expect(ids).not.toContain("b01a");
  expect(ids.slice(ids.indexOf("b01b"), ids.indexOf("b01b") + 3)).toEqual([
    "b01b",
    "b01c",
    "n03",
  ]);
  const broken = structuredClone(e);
  Object.assign(broken.script[0], { goto: "n01" });
  expect(() => [...paths(broken)]).toThrow();
});
it("accepts complete forms and alternatives only", () => {
  expect(matches(" Feels ", "feels")).toBe(true);
  expect(matches("feel", "feels")).toBe(false);
  expect(matches("ARE", "is", "are")).toBe(true);
});
it("normalizes dictation and keeps apostrophes", () => {
  expect(normalize(" It’s   COLD... Really?! ")).toBe("it's cold really");
  expect(normalize("It's")).not.toBe(normalize("its"));
});
it("restores branch, step, draft and grade after serialization", () => {
  const saved = {
    ...start(e),
    step: 9,
    index: 2,
    lineId: "b01c",
    choices: { b01: 1 },
    draft: "Hi",
    result: "no",
  };
  expect(restore(e, JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  expect(restore(e, { ...saved, lineId: "missing" })).toEqual(start(e));
});
it("only the required section opens the following episode", () => {
  const r = start(e);
  expect(unlocked(list, {}, "s0e01")).toBe(true);
  expect(unlocked(list, { s0e01: r }, "s0e02")).toBe(false);
  r.done.required = true;
  expect(unlocked(list, { s0e01: r }, "s0e02")).toBe(true);
  expect(unlocked(list, { s0e01: r }, "s0e03")).toBe(false);
});

it("uses WebP for every setting and legacy local memory image", () => {
  expect(backgroundUrl("san-truong")).toBe("/backgrounds/san-truong.webp");
  expect(backgroundUrl("san-truong", "/backgrounds/hoang-hon.png")).toBe(
    "/backgrounds/hoang-hon.webp",
  );
  expect(backgroundUrl("san-truong", "/memories/page.png")).toBe(
    "/memories/page.png",
  );
  for (const item of list) {
    const episode: Episode = read(item.id);
    expect(
      readFileSync(
        "public" + backgroundUrl(episode.setting, episode.part3.memory.image),
      ).length,
    ).toBeGreaterThan(0);
  }
});

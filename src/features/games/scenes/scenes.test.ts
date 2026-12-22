import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import type { Episode } from "../../../data/episode";
import {
  adverts,
  broadcast,
  broadcasts,
  interviews,
  messages,
  notices,
} from "../bank/asks";
import { escapeRoom, riddle, riddles } from "../bank/riddles";
import { strange } from "../bank/shifts";
import { bills, goods, guests, orders, total } from "../bank/shop";
import { go, routes, side, start } from "../bank/streets";
import { cases } from "../bank/suspects";
import { chats, long, twists, uses } from "../bank/writing";
const many = <T>(make: () => T[]) => Array.from({ length: 60 }, make).flat();
it("has complete questions with different answers", () => {
  for (const bank of [notices, interviews, messages, adverts, broadcasts]) {
    expect(new Set(bank.map((a) => a.id)).size).toBe(bank.length);
    for (const a of bank) {
      expect(new Set(a.options).size, a.body).toBe(a.options.length);
      expect(a.options.length).toBeGreaterThan(2);
      expect(a.meaning, a.body).toBeTruthy();
    }
  }
  for (const a of adverts) expect(a.body.split("___")).toHaveLength(2);
  expect(broadcast()).toHaveLength(3);
});
it("changes three words of real dialogue", () => {
  for (const scene of strange) {
    const e: Episode = JSON.parse(
      readFileSync("data/episodes/" + scene.episode + ".json", "utf8"),
    );
    const script = e.script.flatMap((l) =>
      "en" in l ? [l.speaker + l.en] : [],
    );
    expect(scene.cards, scene.id).toHaveLength(3);
    const back = scene.lines.map(
      ({ speaker, parts }) =>
        speaker +
        parts
          .map(({ word, shift }) => {
            const card = scene.cards.find((c) => c.id === shift);
            const now = card && /“(.+)”/.exec(card.meaning)![1];
            return card ? word.replace(now!, card.text) : word;
          })
          .join(" "),
    );
    for (const line of back) expect(script).toContain(line);
  }
});
it("leaves exactly one thief", () => {
  for (const c of many(cases)) {
    expect(c.clues.length).toBeGreaterThan(1);
    expect(
      [0, 1, 2, 3].filter((i) => c.clues.every((f) => f.who.includes(i))),
    ).toEqual([c.thief]);
  }
});
it("sells things that have pictures, at a price among the choices", () => {
  for (const g of goods)
    expect(existsSync("public/objects/" + g.name + ".webp"), g.name).toBe(true);
  for (const o of many(orders)) {
    const options = bills(total(o));
    expect(options).toContain("$" + total(o));
    expect(new Set(options).size).toBe(4);
    for (const w of o.wants) expect(o.stall).toContain(w.good);
  }
});
it("has the right dish on every menu", () => {
  for (const g of many(guests)) expect(g.dishes).toContain(g.pick);
});
it("keeps every route inside the town", () => {
  for (const r of many(routes)) {
    let at = start;
    for (const m of r.moves) {
      at = go(at, m);
      expect(Math.min(at.x, at.y)).toBeGreaterThanOrEqual(0);
      expect(Math.max(at.x, at.y)).toBeLessThan(side);
    }
    expect(at).toEqual(r.end);
  }
});
it("hides one riddle in each place", () => {
  expect(escapeRoom().map((r) => r.place)).toEqual([
    "desk",
    "picture",
    "shelf",
    "door",
  ]);
  for (const r of riddles) {
    expect(riddle(r)).toHaveLength(2);
    if (!r.options) expect(riddle(r)[1]).toMatch(/^[a-z]+$/);
  }
});
it("accepts every sample sentence and other forms of a word", () => {
  for (const p of [...chats, ...Object.values(twists).flat()]) {
    for (const w of p.words) expect(uses(p.text, w.forms), p.text).toBe(true);
    expect(long(p.text, 4), p.text).toBe(true);
    expect(p.meaning, p.ask).toBeTruthy();
  }
  for (const c of chats) expect(c.reply, c.ask).toBeTruthy();
  expect(uses("I am coming home.", ["come", "came"])).toBe(true);
  expect(uses("She went back.", ["go", "went"])).toBe(true);
  expect(uses("I see goats.", ["go"])).toBe(false);
  expect(long("want want want want", 4)).toBe(false);
});

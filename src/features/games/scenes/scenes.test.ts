import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import type { Episode } from "../../../data/episode";
import {
  adverts,
  broadcasts,
  interviews,
  messages,
  notices,
} from "../bank/asks";
import { riddle, riddles } from "../bank/riddles";
import { hours, mail, rooms, type Plan } from "../bank/diary";
import { build, places } from "../bank/rooms";
import { strange } from "../bank/shifts";
import { dishes, goods, guest, menu, order, shelf } from "../bank/shop";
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
it("sells things that have pictures", () => {
  for (const g of goods)
    expect(existsSync("public/objects/" + g.name + ".webp"), g.name).toBe(true);
});
it("has guests that can be served, and not with just anything", () => {
  for (let i = 0; i < 200; i++) {
    const stall = shelf();
    const { ok, meaning } = order(stall, i % 6);
    const tray = Object.fromEntries(
      meaning.split(", ").map((w) => {
        const at = w.indexOf(" ");
        const good = stall.find((g) => g.meaning === w.slice(at + 1))!;
        return [good.name, Number(w.slice(0, at))];
      }),
    );
    expect(ok(tray)).toBe(true);
    expect(ok({})).toBe(false);
    const list = menu();
    const eater = guest(list);
    const right = list.filter((d) => eater.ok({ [d.name]: 1 })).length;
    expect([1, 2]).toContain(right);
  }
  expect(dishes.length).toBeGreaterThan(8);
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
it("builds rooms whose clues have one right answer among them", () => {
  for (const r of riddles) {
    expect(riddle(r)).toHaveLength(2);
    if (!r.options) expect(riddle(r)[1]).toMatch(/^[a-z]+$/);
  }
  const words = ["bread", "window", "teacher"].map((text) => ({
    id: text,
    text,
    meaning: text,
  }));
  for (let i = 0; i < 300; i++) {
    const { clues, code } = build(i % 5, words);
    expect(new Set(code).size).toBe(3);
    for (const p of places) {
      const { options, right, digit } = clues[p];
      expect(code).toContain(String(digit));
      if (!options) continue;
      expect(options.filter((o) => o === right)).toHaveLength(1);
      expect(new Set(options).size, options.join()).toBe(options.length);
    }
  }
});
it("writes mails that the diary can always answer", () => {
  let day: Plan[] = [];
  const kinds = new Set<string>();
  for (let i = 0; i < 1500; i++) {
    const m = mail(day);
    const spots = hours.flatMap((_, hour) =>
      Array.from({ length: rooms }, (_, r) => ({ hour, room: r + 1 })),
    );
    const right = spots.filter(m.ok);
    expect(right.length, m.text).toBeGreaterThan(0);
    expect(right.length, m.text).toBeLessThanOrEqual(rooms);
    expect(m.meaning).not.toMatch(/undefined/);
    day = m.apply(day, right[0]);
    kinds.add(m.text.split(" ").slice(0, 2).join(" "));
    const places = day.map((p) => p.hour + ":" + p.room);
    expect(new Set(places).size).toBe(places.length);
    expect(new Set(day.map((p) => p.text)).size).toBe(day.length);
  }
  expect(kinds.size).toBeGreaterThan(8);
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

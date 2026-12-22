import { it, expect } from "vitest";
import {
  dialogueCards,
  scramble,
  hint,
  pairs,
  questions,
  playable,
  pickGame,
  points,
} from "./game";
import { readFileSync } from "node:fs";
import type { Episode } from "../../data/episode";
import type { Dictionary } from "../../data/types";
import { encounter, grade } from "../../lib/srs";
const d: Dictionary = JSON.parse(
  readFileSync("data/dictionary/dictionary.json", "utf8"),
);
const episode = (i: number): Episode =>
  JSON.parse(readFileSync("data/episodes/s0e0" + i + ".json", "utf8"));
const words = new Map(d.words.map((w) => [w.id, w]));
const dict = Object.fromEntries(
  d.senses.map((sense) => [
    sense.id,
    { sense, word: words.get(sense.wordId)! },
  ]),
);
const cards = playable(episode(1), dict, {});
it("selects the actual episode sense without leaking locked compact words", () => {
  expect(cards.length).toBe(10);
  expect(
    playable(episode(2), dict, {}).find((c) => c.text === "love")?.meaning,
  ).toBe("rất thích");
  const e = episode(3);
  expect(playable(e, dict, {}).some((c) => c.text === "real")).toBe(false);
  expect(
    playable(e, dict, {
      "en:really#adv1": grade(encounter("en:really#adv1"), "recall", true),
    }).some((c) => c.text === "real"),
  ).toBe(true);
});
it("deals two distinct languages per pair", () => {
  const deck = pairs(cards.slice(0, 4), 4);
  expect(deck).toHaveLength(8);
  for (const card of cards.slice(0, 4))
    expect(
      deck
        .filter((t) => t.id === card.id)
        .map((t) => t.label)
        .sort(),
    ).toEqual([card.text, card.meaning].sort());
});
it("has exactly one answer in each catch lane group", () => {
  const rounds = questions(cards);
  expect(new Set(rounds.map((q) => q.answer.id)).size).toBe(cards.length);
  for (const q of rounds) {
    expect(new Set(q.options.map((c) => c.text)).size).toBe(3);
    expect(
      q.options.filter((c) => c.meaning === q.answer.meaning),
    ).toHaveLength(1);
  }
});
it("scrambles repeated letters and repairs a wrong prefix with one hint", () => {
  const letters = scramble("little");
  expect([...letters].sort()).toEqual([..."little"].sort());
  expect(letters.join("")).not.toBe("little");
  let ids = [letters.indexOf("t")];
  for (let i = 0; i < 6; i++) ids = hint("little", letters, ids);
  expect(new Set(ids).size).toBe(6);
  expect(ids.map((i) => letters[i]).join("")).toBe("little");
});
it("counts misses and assisted answers only once", () => {
  expect(points(4, 0)).toBe(400);
  expect(points(4, 1)).toBe(300);
  expect(points(4, 4)).toBe(0);
});

it.each([1, 2, 3])(
  "restores five distinct, eligible dialogue gaps in episode %i",
  (i) => {
    const e = episode(i);
    const pool = playable(e, dict, {});
    const deck = dialogueCards(e, pool);
    expect(deck.length).toBeGreaterThanOrEqual(5);
    expect(new Set(deck.map((c) => c.id)).size).toBe(deck.length);
    for (const { cue, id } of deck) {
      const { before, after, form } = cue!;
      expect(pool.some((c) => c.id === id)).toBe(true);
      expect(
        e.script.some(
          (l) =>
            "words" in l &&
            !/^b/.test(l.id) &&
            l.en === before + form + after &&
            l.words.some((w) => w.senseId === id),
        ),
      ).toBe(true);
      expect((before + " " + after).toLowerCase().split(/\W+/)).not.toContain(
        form.toLowerCase(),
      );
    }
  },
);
import { field, path, size } from "./hunt/deal";
import { statements } from "./verdict/deal";
import { pieces, dialogue } from "./sentence/deal";
it.each([1, 2, 3])(
  "deals all new games from unlocked senses of episode %i",
  (i) => {
    const e = episode(i);
    const pool = playable(e, dict, {});
    expect(pool.length).toBeGreaterThanOrEqual(8);
    const verdict = pool.slice(0, 8);
    const claims = statements(verdict);
    expect(claims.filter((s, i) => s === verdict[i].meaning)).toHaveLength(4);
    const hunt = pool.filter(
      (c) => c.text.length >= 3 && c.text.length <= size,
    );
    expect(hunt.length).toBeGreaterThanOrEqual(5);
    const sought = hunt.slice(0, 5).map((c) => c.text);
    const line = "Is it a cat?";
    const { letters, spots, secret } = field(sought, [line]);
    for (const word of sought)
      expect(spots[word].map((i) => letters[i]).join("")).toBe(
        word.toUpperCase(),
      );
    const used = Object.values(spots).flat();
    expect(new Set(used).size).toBe(used.length);
    expect(secret).toBe(line);
    expect(letters.filter((_, i) => !used.includes(i)).join("")).toMatch(
      /^ISITACAT★*$/,
    );
    const sentences = dialogueCards(e, pool)
      .map(dialogue)
      .filter((l) => l.split(/\s+/).length >= 3 && l.split(/\s+/).length <= 10);
    expect(sentences.length).toBeGreaterThanOrEqual(4);
    for (const l of sentences) {
      const deck = pieces(l);
      expect(deck.join(" ")).not.toBe(l);
      expect(deck.sort()).toEqual(l.split(/\s+/).sort());
    }
  },
);
it("prevents wrapping across rows and accepts straight diagonals", () => {
  expect(path(6, 7)).toEqual([]);
  expect(path(0, 16)).toEqual([0, 8, 16]);
  expect(path(1, 15)).toEqual([1, 8, 15]);
  expect(path(1, 10)).toEqual([]);
});
import { flights } from "./fly/deal";
import { furnish, objects, roomCards, spots } from "./room/objects";
import { better } from "./best";
import { streak } from "./Turn";
import { deal } from "./game";
it.each([1, 2, 3])("flies one heard word per line in episode %i", (i) => {
  const e = episode(i);
  const deck = dialogueCards(e, playable(e, dict, {})).slice(0, 5);
  flights(deck).forEach((options, n) => {
    const heard = dialogue(deck[n])
      .toLowerCase()
      .split(/[^a-z']+/);
    expect(options.length).toBeGreaterThanOrEqual(3);
    expect(
      options.filter((c) => heard.includes(c.cue!.form.toLowerCase())),
    ).toEqual([deck[n]]);
  });
});
it("furnishes a room with every wanted object from the dictionary", () => {
  const rows = d.words.map((w) => ({
    id: w.id,
    text: w.text,
    pos: "n",
    meaning: "",
    batch: 0,
  }));
  const pool = roomCards(rows);
  expect(pool).toHaveLength(objects.length);
  const things = furnish(pool.slice(0, 6));
  expect(new Set(things).size).toBe(spots.length);
  for (const c of pool.slice(0, 6)) expect(things).toContain(c.text);
});
it("deals due words first", () => {
  const pool = cards.map((c, i) => ({ ...c, due: i > 7 }));
  expect(deal(pool, 4).filter((c) => c.due)).toHaveLength(2);
});
it("tracks streaks and personal bests", () => {
  expect(streak([true, false, true, true, undefined])).toBe(2);
  expect(streak([undefined])).toBe(0);
  expect(better(0, undefined, false)).toBe(false);
  expect(better(300, 200, false)).toBe(true);
  expect(better(6, 5, true)).toBe(false);
});

it("a random game differs from the last one unless it is the only one", () => {
  for (let i = 0; i < 50; i++)
    expect(pickGame(["fly", "rain", "room"], "rain")).not.toBe("rain");
  expect(pickGame(["rain"], "rain")).toBe("rain");
  expect(pickGame([])).toBeUndefined();
});
it("keeps every word apart from its meaning on the pair board", () => {
  for (const columns of [2, 4])
    for (let n = 0; n < 300; n++)
      pairs(cards.slice(0, 4), columns).forEach((t, i, deck) => {
        expect(deck[i + columns]?.id).not.toBe(t.id);
        if ((i + 1) % columns) expect(deck[i + 1]?.id).not.toBe(t.id);
      });
});
it("deals words the last round did not use, due ones first", () => {
  const pool = cards.map((c, i) => ({ ...c, due: i < 5 }));
  const first = deal(pool, 4).map((c) => c.id);
  const second = deal(pool, 4, first);
  expect(second.some((c) => first.includes(c.id))).toBe(false);
  expect(second.filter((c) => c.due)).toHaveLength(1);
});

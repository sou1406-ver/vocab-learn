import { Ajv2020 } from "ajv/dist/2020.js";
import { readFileSync, readdirSync, cpSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import type { Episode, Line } from "../src/data/episode.ts";
import type { Listing } from "../src/features/episode/engine.ts";
import { paths, tokens } from "../src/features/episode/engine.ts";
import { words, senses } from "./validate-dictionary.ts";
const read = (id: string) =>
  JSON.parse(readFileSync("data/episodes/" + id + ".json", "utf8"));
const validate = new Ajv2020({ allErrors: true }).compile<Episode>(
  read("episode.schema"),
);
const list: Listing[] = read("index");
assert.deepEqual(
  list.map((x) => x.id).sort(),
  readdirSync("data/episodes")
    .filter((x) => /^s\d+e\d+\.json$/.test(x))
    .map((x) => x.slice(0, -5))
    .sort(),
);
for (const item of list) {
  const e: Episode = read(item.id);
  if (!validate(e))
    throw Error(item.id + JSON.stringify(validate.errors?.slice(0, 3)));
  assert.equal(e.id, item.id);
  const ids = [...e.newWords, ...e.reviewWords];
  assert.equal(new Set(ids).size, ids.length);
  assert(
    e.newWords.length >= 8 &&
      e.newWords.length <= 10 &&
      e.reviewWords.length <= 3,
  );
  const learn = (id: string) => {
    const s = senses.get(id);
    assert(s?.learnable && !words.get(s.wordId)?.isFunctionWord, id);
  };
  [...ids, ...e.part3.writing.useWords].forEach(learn);
  const lines = new Map(e.script.map((n) => [n.id, n]));
  assert.equal(lines.size, e.script.length);
  for (const id of [
    ...e.part2.grammar.examples,
    ...e.part3.dictation,
    e.part3.memory.quoteLine,
  ]) {
    const n = lines.get(id);
    assert(n && !("type" in n), id);
  }
  for (const n of e.script) {
    if ("type" in n) {
      for (const op of n.options) assert(lines.has(op.goto), op.goto);
      continue;
    }
    if (n.goto) assert(lines.has(n.goto), n.goto);
    for (const w of n.words) {
      learn(w.senseId);
      assert(tokens(n.en).includes(w.form), n.id + " " + w.form);
    }
    if (n.guess)
      assert(
        n.words.some(
          (w) => w.senseId === n.guess?.senseId && w.form === n.guess.form,
        ),
        n.id,
      );
  }
  for (const q of e.part2.questions)
    assert(q.answer >= 0 && q.answer < q.options.length);
  const reached = new Set<string>();
  for (const path of paths(e)) {
    path.forEach((n) => reached.add(n.id));
    const dialogue = path.filter((n): n is Line => !("type" in n));
    const guesses = dialogue.filter((n) => n.guess);
    assert(dialogue.length >= 15 && dialogue.length <= 25);
    assert(guesses.length >= 2 && guesses.length <= 3);
    const seen = new Set<string>();
    for (const n of dialogue) {
      if (n.guess) assert(seen.has(n.guess.senseId), n.id);
      n.words.forEach((w) => seen.add(w.senseId));
    }
    for (const id of ids) assert(seen.has(id), e.id + " missing " + id);
    console.log(e.id, dialogue.length, "lines", guesses.length, "guesses");
  }
  assert.equal(reached.size, e.script.length);
}
if (process.argv.includes("--copy")) {
  cpSync("data/episodes", "public/episodes", { recursive: true });
  const forms: Record<string, string> = {};
  for (const w of words.values())
    for (const f of w.forms ?? []) forms[f.toLowerCase()] ??= w.id;
  writeFileSync("public/episodes/forms.json", JSON.stringify(forms));
}

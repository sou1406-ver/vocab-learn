import { mkdirSync, writeFileSync } from "node:fs";
import { data, senses } from "./validate-dictionary.ts";
const dir = "public/dictionary/";
mkdirSync(dir, { recursive: true });
function save(name: string, value: unknown) {
  writeFileSync(dir + name + ".json", JSON.stringify(value));
}
const chunks = Array.from(
  { length: 23 },
  () =>
    [] as { word: (typeof data.words)[number]; senses: typeof data.senses }[],
);
save(
  "index",
  data.words.map((word) => {
    const batch = data.batches[word.text.toLowerCase()];
    const items = word.senseIds.map((id) => senses.get(id)!);
    chunks[batch].push({ word, senses: items });
    return {
      id: word.id,
      text: word.text,
      us: word.ipa?.us,
      pos: items[0].pos,
      meaning: items[0].meaningVi,
      batch,
      compact: word.display === "compact" || undefined,
      functionWord: word.isFunctionWord || undefined,
    };
  }),
);
chunks.forEach((chunk, i) => save(String(i), chunk));

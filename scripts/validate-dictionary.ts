import { Ajv2020 } from "ajv/dist/2020.js";
import formats from "ajv-formats";
import { read, schema } from "./schema.ts";
import type { Dictionary } from "../src/data/types.ts";
const ajv = new Ajv2020({ allErrors: true });
formats(ajv);
export const data: Dictionary = read("dictionary");
if (!ajv.validate(schema, data))
  throw Error(ajv.errorsText(ajv.errors?.slice(0, 10)));
export const words = new Map(data.words.map((w) => [w.id, w]));
export const senses = new Map(data.senses.map((s) => [s.id, s]));
if (words.size !== data.words.length || senses.size !== data.senses.length)
  throw Error("Duplicate ID");
for (const w of data.words) {
  if (
    !Number.isInteger(data.batches[w.text.toLowerCase()]) ||
    !w.senseIds.length ||
    w.senseIds.some((id) => senses.get(id)?.wordId !== w.id)
  )
    throw Error(w.id);
  if (
    w.display === "compact" &&
    (!w.headId ||
      !words.has(w.headId) ||
      w.senseIds.some(
        (id) =>
          senses.get(id)?.unlockAfter !== words.get(w.headId!)?.senseIds[0],
      ))
  )
    throw Error(w.id);
}
for (const s of data.senses)
  if (!words.get(s.wordId)?.senseIds.includes(s.id)) throw Error(s.id);
console.log(words.size, "words", senses.size, "senses");

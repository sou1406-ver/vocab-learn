import { readFileSync } from "node:fs";
export const read = (name: string) =>
  JSON.parse(readFileSync("data/dictionary/" + name + ".json", "utf8"));
const source = read("dictionary.v2.schema");
const ref = (name: string) => ({ $ref: "#/$defs/" + name });
export const schema = {
  ...source,
  title: "Dictionary",
  type: "object",
  additionalProperties: false,
  required: ["version", "batches", "words", "senses"],
  properties: {
    version: { const: 2, type: "integer" },
    batches: {
      type: "object",
      additionalProperties: { type: "integer", minimum: 0, maximum: 22 },
    },
    words: { type: "array", items: ref("Word") },
    senses: { type: "array", items: ref("Sense") },
  },
};

import { compile } from "json-schema-to-typescript";
import { writeFileSync, readFileSync } from "node:fs";
import { schema } from "./schema.ts";
writeFileSync(
  "src/data/types.ts",
  await compile(schema, "Dictionary", { unreachableDefinitions: true }),
);
writeFileSync(
  "src/data/episode.ts",
  await compile(
    JSON.parse(readFileSync("data/episodes/episode.schema.json", "utf8")),
    "Episode",
  ),
);

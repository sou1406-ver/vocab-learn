import { compile } from "json-schema-to-typescript";
import { writeFileSync } from "node:fs";
import { schema } from "./schema.ts";
writeFileSync(
  "src/data/types.ts",
  await compile(schema, "Dictionary", { unreachableDefinitions: true }),
);

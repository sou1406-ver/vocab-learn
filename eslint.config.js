import ts from "typescript-eslint";
export default [
  { ignores: ["dist/**", "src/data/types.ts", "src/data/episode.ts"] },
  ...ts.configs.recommended,
];

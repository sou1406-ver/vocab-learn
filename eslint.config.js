import ts from "typescript-eslint";
export default [
  { ignores: ["dist/**", "src/data/types.ts"] },
  ...ts.configs.recommended,
];

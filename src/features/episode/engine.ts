import type { Episode, Line } from "../../data/episode.ts";
export type Node = Episode["script"][number];
export type Listing = Pick<Episode, "id" | "title" | "number" | "season">;
export type Run = {
  step: number;
  lineId: string;
  index: number;
  choices: Record<string, number>;
  guesses: Record<string, boolean>;
  flipped: string[];
  done: { required: boolean; optional: number[] };
  updatedAt: number;
  queue: string[];
  resume?: { index: number; draft: string; result: string };
  result?: string;
  draft?: string;
};
export type Runs = Record<string, Run | undefined>;
export function start(e: Episode): Run {
  return {
    step: e.previously ? 1 : 2,
    lineId: e.script[0].id,
    index: 0,
    choices: {},
    guesses: {},
    flipped: [],
    done: { required: false, optional: [] },
    updatedAt: 0,
    queue: [],
  };
}
export function unlocked(list: Listing[], runs: Runs, id: string) {
  const i = list.findIndex((x) => x.id === id);
  return i === 0 || (i > 0 && !!runs[list[i - 1].id]?.done.required);
}
export function next(e: Episode, n: Node, option = 0) {
  if ("type" in n) return n.options[option].goto;
  if (n.goto) return n.goto;
  const after = e.script[e.script.indexOf(n) + 1];
  return after && !/^b\d+[a-z]/.test(after.id) ? after.id : undefined;
}
export function* paths(
  e: Episode,
  id = e.script[0].id,
  visited: string[] = [],
): Generator<Node[]> {
  const n = e.script.find((x) => x.id === id);
  if (!n || visited.includes(id)) throw Error("Invalid jump or cycle: " + id);
  for (const i of "type" in n ? n.options.map((_, i) => i) : [0]) {
    const target = next(e, n, i);
    if (!target) yield [n];
    else
      for (const tail of paths(e, target, [...visited, id])) yield [n, ...tail];
  }
}
export function route(e: Episode, run: Run) {
  const lines: Line[] = [];
  let id: string | undefined = e.script[0].id;
  const visited = new Set<string>();
  while (id && !visited.has(id)) {
    visited.add(id);
    const node: Node = e.script.find((n) => n.id === id)!;
    if (!("type" in node)) lines.push(node);
    id = next(e, node, run.choices[node.id]);
  }
  return lines;
}
export function matches(text: string, ...answers: string[]) {
  return answers.some(
    (x) => x.trim().toLowerCase() === text.trim().toLowerCase(),
  );
}
export function normalize(text: string) {
  return text
    .toLowerCase()
    .replaceAll("’", "'")
    .replace(/[^a-z0-9'\s]/g, "")
    .trim()
    .replace(/\s+/g, " ");
}
export function tokens(text: string) {
  return text.split(/([a-zA-Z]+(?:['’][a-zA-Z]+)*)/g);
}
export function restore(e: Episode, saved?: Run) {
  return saved && e.script.some((n) => n.id === saved.lineId)
    ? saved
    : start(e);
}

export function backgroundUrl(setting: string, image?: string) {
  if (!image) return "/backgrounds/" + setting + ".webp";
  return image.startsWith("/backgrounds/")
    ? image.replace(/\.png$/i, ".webp")
    : image;
}

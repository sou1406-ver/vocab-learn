import type { Card } from "../game";
export const side = 5;
export type Move = "forward" | "left" | "right";
export type Spot = { x: number; y: number; turn: number };
export const start: Spot = { x: 2, y: 4, turn: 0 };
const ahead = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
export function go({ x, y, turn }: Spot, move: Move): Spot {
  if (move === "left") return { x, y, turn: turn - 1 };
  if (move === "right") return { x, y, turn: turn + 1 };
  const [dx, dy] = ahead[((turn % 4) + 4) % 4];
  return { x: x + dx, y: y + dy, turn };
}
export type Route = Card & { moves: Move[]; end: Spot };
const inside = ({ x, y }: Spot) => x >= 0 && y >= 0 && x < side && y < side;
const blocks = (n: number) =>
  "Go straight for " + ["", "one block", "two blocks", "three blocks"][n] + ".";
const any = (n: number) => 1 + Math.floor(Math.random() * n);
function route(i: number): Route {
  for (;;) {
    // Later routes have one more turn.
    const legs = Array.from({ length: i < 2 ? 2 : 3 }, () => any(3));
    const turns = legs.map(() =>
      Math.random() < 0.5 ? ("left" as const) : ("right" as const),
    );
    const moves: Move[] = [];
    const said: string[] = [];
    const told: string[] = [];
    legs.forEach((n, k) => {
      if (k) {
        moves.push(turns[k]);
        said.push("Turn " + turns[k] + ".");
        told.push(turns[k] === "left" ? "rẽ trái" : "rẽ phải");
      }
      for (let s = 0; s < n; s++) moves.push("forward");
      said.push(blocks(n));
      told.push("đi thẳng " + n + " ô");
    });
    let at = start;
    if (!moves.every((m) => inside((at = go(at, m))))) continue;
    return {
      id: "route:" + i,
      text: said.join(" "),
      meaning: told.join(", "),
      moves,
      end: at,
    };
  }
}
export const routes = (): Route[] => [0, 1, 2, 3].map(route);

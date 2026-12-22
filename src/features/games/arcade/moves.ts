export const side = 10;
export type Cell = { x: number; y: number };
export type Food = Cell & { letter: string };
export type Snake = { body: Cell[]; food: Food[]; eaten: number };
export const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const alphabet = "abcdefghijklmnopqrstuvwxyz";
const any = (n: number) => Math.floor(Math.random() * n);
/** The next letter and three decoys, away from the snake and each other. */
export function serve(word: string, eaten: number, body: Cell[]): Food[] {
  const letters = [word[eaten]];
  while (letters.length < 4) {
    const l = alphabet[any(26)];
    if (!letters.includes(l)) letters.push(l);
  }
  const taken = [...body];
  return letters.map((letter) => {
    let cell: Cell;
    do cell = { x: any(side), y: any(side) };
    while (
      taken.some((t) => Math.abs(t.x - cell.x) + Math.abs(t.y - cell.y) < 2)
    );
    taken.push(cell);
    return { ...cell, letter };
  });
}
/** One step; edges wrap round. Says what the head ran into, if anything. */
export function step(snake: Snake, dir: Cell, word: string) {
  const [head] = snake.body;
  const next = {
    x: (head.x + dir.x + side) % side,
    y: (head.y + dir.y + side) % side,
  };
  const bite = snake.food.find((f) => same(f, next));
  const right = bite?.letter === word[snake.eaten];
  const body = [next, ...(right ? snake.body : snake.body.slice(0, -1))];
  const eaten = snake.eaten + Number(right);
  const crash =
    (!!bite && !right) || body.slice(1).some((cell) => same(cell, next));
  return {
    snake: {
      body,
      eaten,
      food:
        right && eaten < word.length ? serve(word, eaten, body) : snake.food,
    },
    crash,
    won: eaten === word.length,
  };
}

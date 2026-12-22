export const side = 10;
export type Cell = { x: number; y: number };
export type Food = Cell & { letter: string };
export type Snake = { body: Cell[]; food: Food[]; eaten: number };
export const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const alphabet = "abcdefghijklmnopqrstuvwxyz";
const any = (n: number) => Math.floor(Math.random() * n);
/** This many letters of the word lie on the yard, so a way can be planned. */
const ahead = 4;
/** Letters stay where they are; the ones still missing are laid out. */
export function serve(
  word: string,
  eaten: number,
  body: Cell[],
  old: Food[] = [],
): Food[] {
  const food = [...old];
  const spare = old.map((f) => f.letter);
  const wanted = [...word.slice(eaten, eaten + ahead)].filter((l) => {
    const i = spare.indexOf(l);
    if (i >= 0) spare.splice(i, 1);
    return i < 0;
  });
  // Two letters that are not in the word.
  const strange = [...alphabet].filter((l) => !word.includes(l));
  for (let n = spare.length; n < 2; n++) {
    let l: string;
    do l = strange[any(strange.length)];
    while (food.some((f) => f.letter === l) || wanted.includes(l));
    wanted.push(l);
  }
  const far = (a: Cell, b: Cell) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  for (const letter of wanted) {
    let cell: Cell;
    let tries = 0;
    do {
      cell = { x: any(side), y: any(side) };
      // A full yard has to do with less room between things.
      const room = tries++ < 200 ? 2 : 1;
      if (
        [...body, ...food].every((t) => far(t, cell) >= room) &&
        far(body[0], cell) > 2
      )
        break;
    } while (tries < 2000);
    food.push({ ...cell, letter });
  }
  return food;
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
        right && eaten < word.length
          ? serve(
              word,
              eaten,
              body,
              snake.food.filter((f) => f !== bite),
            )
          : snake.food,
    },
    crash,
    won: eaten === word.length,
  };
}

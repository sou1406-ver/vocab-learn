import { burst } from "../fx/sparks";
import { play } from "../fx/sound";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import Challenge from "../Challenge";
import { ClockButtons } from "../clock";
import type { Card, RoundProps } from "../game";
import { useArcade, Veil, type Arcade } from "./arcade";
import { serve, side, step, type Cell } from "./moves";
const ways = {
  ArrowUp: { x: 0, y: -1, name: "Lên", Icon: ArrowUp },
  ArrowLeft: { x: -1, y: 0, name: "Trái", Icon: ArrowLeft },
  ArrowDown: { x: 0, y: 1, name: "Xuống", Icon: ArrowDown },
  ArrowRight: { x: 1, y: 0, name: "Phải", Icon: ArrowRight },
};
const at = ({ x, y }: Cell) => ({
  left: (x * 100) / side + "%",
  top: (y * 100) / side + "%",
});
function Yard({
  card,
  arcade,
  answer,
  result,
}: {
  card: Card;
  arcade: Arcade;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const word = card.text.toLowerCase();
  const [snake, set] = useState(() => {
    const body = [
      { x: 2, y: 5 },
      { x: 1, y: 5 },
    ];
    return { body, eaten: 0, food: serve(word, 0, body) };
  });
  const [dir, turn] = useState<Cell>({ x: 1, y: 0 });
  const { paused, slow } = arcade.clock;
  const over = result !== undefined;
  const touch = useRef<Cell>(undefined);
  function move(way: Cell) {
    const { snake: next, crash, won } = step(snake, way, word);
    set(next);
    if (next.eaten > snake.eaten) {
      play("eat", next.eaten * 2);
      burst(document.querySelector(".yard .head"), 9, ["#ffda50", "#8ee06c"]);
    } else if (crash) play("thud");
    if (won) answer(true);
    else if (crash) answer(false);
  }
  useEffect(() => {
    if (paused || slow || over) return;
    const id = setTimeout(() => move(dir), 300);
    return () => clearTimeout(id);
  });
  function steer(way: Cell) {
    if (over || paused) return;
    const [head, neck] = snake.body;
    // Turning back into its own neck is ignored, as in every snake game.
    if (
      (head.x + way.x + side) % side === neck.x &&
      (head.y + way.y + side) % side === neck.y
    )
      return;
    turn(way);
    if (slow) move(way);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      const way = ways[e.key as keyof typeof ways];
      if (!way || over) return;
      e.preventDefault();
      steer(way);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <>
      <h2>{card.meaning}</h2>
      <div className="blanks" lang="en">
        {[...word].map((l, i) => (
          <i key={i} className={i < snake.eaten ? "" : over ? "late" : "empty"}>
            {i < snake.eaten || over ? l : ""}
          </i>
        ))}
      </div>
      <div
        className="yard"
        onPointerDown={(e) => {
          touch.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (!touch.current) return;
          const x = e.clientX - touch.current.x;
          const y = e.clientY - touch.current.y;
          if (Math.max(Math.abs(x), Math.abs(y)) < 18) return;
          steer(
            Math.abs(x) > Math.abs(y)
              ? { x: Math.sign(x), y: 0 }
              : { x: 0, y: Math.sign(y) },
          );
        }}
      >
        {snake.body.map((cell, i) => (
          <i key={i} className={i ? "" : "head"} style={at(cell)} />
        ))}
        {!over &&
          snake.food.map((f) => (
            <b key={f.letter} lang="en" style={at(f)}>
              {f.letter}
            </b>
          ))}
        {!over && <Veil arcade={arcade} />}
      </div>
      {!over && (
        <div className="pad">
          {Object.entries(ways).map(([key, { x, y, name, Icon }]) => (
            <button
              key={key}
              aria-label={name}
              disabled={paused}
              onClick={() => steer({ x, y })}
            >
              <Icon />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
export default function SnakeGame(props: RoundProps) {
  const arcade = useArcade();
  return (
    <Challenge {...props}>
      {(turn) => (
        <>
          <div className="gameTools end">
            <ClockButtons
              clock={arcade.clock}
              label="Tự bò"
              disabled={!arcade.started || turn.result !== undefined}
            />
          </div>
          <Yard {...turn} arcade={arcade} />
        </>
      )}
    </Challenge>
  );
}

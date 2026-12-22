import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { ask, Prompt } from "../ask";
import { burst } from "../fx/sparks";
import { play } from "../fx/sound";
import { speak, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { stream } from "../words";
import { Veil } from "./arcade";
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
/** The snake keeps this much of its body when a new word begins. */
const kept = (words: number) => Math.min(16, 3 + words);
export default function SnakeGame({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade, hits } = run;
  const { slow } = arcade.clock;
  const [words] = useState(() =>
    stream(pool.filter((c) => c.text.length >= 3 && c.text.length <= 8)),
  );
  const [question, turn] = useState(() => ask(words.next(), [], true));
  const { card } = question;
  const word = card.text;
  // A word met for the first time is written out faintly, to be copied.
  const shown =
    card.tier === "new" && !run.played.some((c) => c.id === card.id);
  const [snake, set] = useState(() => {
    const body = [
      { x: 2, y: 5 },
      { x: 1, y: 5 },
      { x: 0, y: 5 },
    ];
    return { body, eaten: 0, food: serve(word, 0, body) };
  });
  const [dir, face] = useState<Cell>(ways.ArrowRight);
  const touch = useRef<Cell>(undefined);
  const pace = Math.max(150, 300 - hits * 9);
  function move(way: Cell) {
    const { snake: next, crash, won } = step(snake, way, word);
    const head = document.querySelector(".yard .head");
    if (won) {
      play("eat", next.eaten * 2);
      run.hit(card, head, word.length * 30);
      speak(word);
      if (shown) words.again(card);
      const fresh = ask(words.next(), pool);
      const body = next.body.slice(0, kept(hits + 1));
      turn(fresh);
      return set({ body, eaten: 0, food: serve(fresh.card.text, 0, body) });
    }
    if (crash) {
      play("thud");
      words.again(card);
      run.miss(card);
      // It goes on, shorter, with the letters laid out anew.
      const body = next.body.slice(0, 3);
      return set({
        body,
        eaten: snake.eaten,
        food: serve(word, snake.eaten, body),
      });
    }
    if (next.eaten > snake.eaten) {
      play("eat", next.eaten * 2);
      burst(head, 9, ["#ffda50", "#8ee06c"]);
    }
    set(next);
  }
  const live = useRef(() => {});
  useEffect(() => {
    live.current = () => move(dir);
  });
  // Turning must not restart the wait for the next step.
  useEffect(() => {
    if (still || slow) return;
    const id = setTimeout(() => live.current(), pace);
    return () => clearTimeout(id);
  }, [snake, still, slow, pace]);
  function steer({ x, y }: Cell) {
    if (still) return;
    const [head, neck] = snake.body;
    // Turning back into its own neck is ignored, as in every snake game.
    if (
      (head.x + x + side) % side === neck.x &&
      (head.y + y + side) % side === neck.y
    )
      return;
    face({ x, y });
    if (slow) move({ x, y });
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      const way = ways[e.key as keyof typeof ways];
      if (!way) return;
      e.preventDefault();
      steer(way);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className="runGame">
      <RunHud run={run} label="Tự bò" />
      <div className="snakeAsk">
        <Prompt
          ask={question}
          on={arcade.started && !run.over}
          again="Nghe lại từ cần đánh vần"
        />
        <div className="blanks" lang="en">
          {[...word].map((l, i) => (
            <i
              key={i}
              className={i < snake.eaten ? "" : shown ? "ghost" : "empty"}
            >
              {i < snake.eaten || shown ? l : ""}
            </i>
          ))}
        </div>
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
        {snake.food.map((f) => (
          <b key={f.x + ":" + f.y} lang="en" style={at(f)}>
            {f.letter}
          </b>
        ))}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="pad">
        {Object.entries(ways).map(([key, { x, y, name, Icon }]) => (
          <button
            key={key}
            aria-label={name}
            disabled={still}
            onClick={() => steer({ x, y })}
          >
            <Icon />
          </button>
        ))}
      </div>
      <News
        run={run}
        hint="Các chữ của từ nằm sẵn trên sân. Tính đường ăn đúng thứ tự, né chữ chưa tới lượt."
      />
    </div>
  );
}

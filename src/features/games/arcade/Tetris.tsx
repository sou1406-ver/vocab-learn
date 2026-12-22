import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowLeftRight } from "lucide-react";
import { slip } from "../fx/fx";
import { beam, burst, glow, shake } from "../fx/sparks";
import { play } from "../fx/sound";
import { shuffle, speak, type Card, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { Veil } from "./arcade";
import { floor, height, land, open, swap, type Draw } from "./stack";
/** Deals sentences of a wanted length, each one once before any returns. */
function dealer(pool: Card[]): Draw {
  let left: Card[] = [];
  return (columns, goals) => {
    const fits = (c: Card) =>
      c.text.split(" ").length === columns &&
      !goals.some((g) => g.card.text === c.text);
    if (!left.some(fits)) left = shuffle(pool);
    const card = left.find(fits) ?? (goals.length ? undefined : left[0]);
    if (!card) return;
    left = left.filter((c) => c !== card);
    return { card, words: card.text.split(" ") };
  };
}
export default function Tetris({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: Infinity });
  const { still, arcade } = run;
  const { slow } = arcade.clock;
  const [draw] = useState(() => dealer(pool));
  const [well, set] = useState(() => open(draw));
  const { columns, column, falling, y, goals, rows, stones } = well;
  const bottom = floor(well);
  const pace = Math.max(280, 900 - well.cleared * 55);
  function drop(at = column) {
    if (still || !falling) return;
    const spot = { ...well, column: at };
    const done = land(spot, draw);
    const line = [...document.querySelectorAll(`[data-row="${done.row}"]`)];
    if (done.cleared) {
      const { card, words } = done.cleared;
      line.forEach((cell) => burst(cell, 9));
      beam(line[0], line.at(-1));
      play("zap");
      run.hit(card, line[Math.floor(line.length / 2)], words.length * 100);
      speak(card.text);
    } else if (done.broken) {
      const { card } = done.broken;
      line.forEach((cell) => burst(cell, 6, ["#8d8a99", "#45424f"]));
      play("crack");
      run.miss(card, { free: true });
      glow(document.querySelector(".well"), "#ff4766");
    } else play("knock", 2 * (rows.length + at));
    if (done.well.lost) {
      play("boom");
      shake(document.querySelector(".well"), 14);
      run.lose();
    }
    set(done.well);
  }
  const move = (by: number) =>
    still ||
    set({
      ...well,
      column: Math.max(0, Math.min(columns - 1, column + by)),
    });
  function hold() {
    if (still) return;
    const next = swap(well);
    if (next === well) return slip();
    play("flip");
    set(next);
  }
  const live = useRef(() => {});
  useEffect(() => {
    live.current = () => {
      if (y >= bottom) drop();
      else set({ ...well, y: y + 1 });
    };
  });
  // Moving sideways must not hold the block up.
  useEffect(() => {
    if (still || slow || !falling) return;
    const id = setTimeout(() => live.current(), pace);
    return () => clearTimeout(id);
  }, [still, slow, falling, y, rows, stones, pace]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (still) return;
      if (e.key === "ArrowLeft") move(-1);
      else if (e.key === "ArrowRight") move(1);
      else if (e.key === "ArrowUp") hold();
      else if (e.key === "ArrowDown") {
        if (y < bottom) set({ ...well, y: y + 1 });
        else drop();
      } else if (e.key === " ") {
        if (!e.repeat) drop();
      } else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const w = 100 / columns;
  const h = 100 / height;
  return (
    <div className="runGame tetris">
      <RunHud run={run} label="Khối rơi" />
      <ul className="orders">
        {goals.map((g) => (
          <li key={g.card.id}>{g.card.meaning}</li>
        ))}
      </ul>
      <div className="well" lang="en">
        {Array.from({ length: columns }, (_, c) => (
          <button
            key={c}
            className={c === column ? "aim" : ""}
            style={{ left: c * w + "%", width: w + "%" }}
            disabled={still}
            tabIndex={-1}
            aria-label={"Thả “" + falling + "” vào cột " + (c + 1)}
            onClick={() => drop(c)}
          />
        ))}
        {Array.from({ length: stones }, (_, i) => (
          <i
            key={i}
            className="stone"
            style={{ bottom: i * h + "%", height: h + "%" }}
          />
        ))}
        {rows.map((row, r) =>
          row.map(
            (word, c) =>
              word !== undefined && (
                <b
                  key={r + ":" + c + word}
                  data-row={r + stones}
                  style={{
                    left: c * w + "%",
                    bottom: (r + stones) * h + "%",
                    width: w + "%",
                    height: h + "%",
                  }}
                >
                  <span>{word}</span>
                </b>
              ),
          ),
        )}
        {falling && arcade.started && !run.over && (
          <>
            <em
              style={{
                left: column * w + "%",
                top: bottom * h + "%",
                width: w + "%",
                height: h + "%",
              }}
            />
            <strong
              key={well.cleared + falling + columns + rows.flat().join()}
              style={{
                left: column * w + "%",
                top: (slow ? 0 : y) * h + "%",
                width: w + "%",
                height: h + "%",
              }}
            >
              <span>{falling}</span>
            </strong>
          </>
        )}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="helpers">
        <button
          aria-label="Sang trái"
          disabled={still}
          onClick={() => move(-1)}
        >
          <ArrowLeft />
        </button>
        <button disabled={still} onClick={hold}>
          <ArrowLeftRight />
          <span lang="en">{well.held ?? "Giữ"}</span>
        </button>
        <button aria-label="Thả xuống" disabled={still} onClick={() => drop()}>
          <ArrowDown />
        </button>
        <button aria-label="Sang phải" disabled={still} onClick={() => move(1)}>
          <ArrowRight />
        </button>
        <small>
          Tiếp theo <b lang="en">{well.queue[0] ?? "…"}</b>
        </small>
      </div>
      <News
        run={run}
        hint="Mỗi hàng là một câu, xếp từ trái sang phải. Từ chưa cần thì bấm Giữ."
      />
    </div>
  );
}

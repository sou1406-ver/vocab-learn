import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { audible } from "../ear/sound";
import { play } from "../fx/sound";
import { beam, shake } from "../fx/sparks";
import { shuffle, speak, type Card, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { useKey } from "../Turn";
import { clash, stream } from "../words";
import { Fuse, Veil } from "./arcade";
import { best, line, side } from "./lines";
type Tile = { card: Card; on: boolean };
const cells = side * side;
/** Two words are called at once and only one can be taken: which helps more? */
export default function Bingo({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade, hits } = run;
  const [words] = useState(() =>
    stream(pool.filter((c) => c.text.length <= 9)),
  );
  const fill = (kept: (Tile | undefined)[]): Tile[] => {
    const here = kept.flatMap((t) => (t ? [t.card] : []));
    return kept.map((tile) => {
      if (tile) return tile;
      const card = words.next((c) => !here.some((h) => clash(h, c)));
      here.push(card);
      return { card, on: false };
    });
  };
  const call = (tiles: Tile[]) =>
    shuffle(tiles.filter((t) => !t.on).map((t) => t.card)).slice(0, 2);
  const [table, set] = useState(() => {
    const tiles = fill(Array(cells).fill(undefined));
    return { tiles, calls: call(tiles), turn: 0 };
  });
  const [foe, march] = useState<number[]>([]);
  const [wins, win] = useState(0);
  const { tiles, calls, turn } = table;
  const [heard, read] = calls;
  // A word nobody has met cannot be known by ear.
  const loud = audible() && heard.tier !== "new";
  useEffect(() => {
    if (arcade.started && !still && loud) speak(heard.text);
  }, [arcade.started, still, loud, heard]);
  function rival() {
    if (Math.random() > Math.min(0.75, 0.4 + wins * 0.04)) return false;
    const next = [...foe, best((i) => foe.includes(i))];
    const done = !!line((i) => next.includes(i));
    march(done ? [] : next);
    return done;
  }
  function answer(at?: number) {
    if (still || (at !== undefined && tiles[at].on)) return;
    const hit = at !== undefined && calls.includes(tiles[at].card);
    let next = tiles;
    if (hit) {
      const at_ = document.querySelectorAll(".tiles button")[at];
      next = tiles.with(at, { ...tiles[at], on: true });
      run.hit(tiles[at].card, at_);
      const full = line((i) => next[i].on);
      if (full) {
        const all = document.querySelectorAll(".tiles button");
        beam(all[full[0]], all[full[side - 1]]);
        play("record");
        run.bonus(500);
        run.tell("BINGO! Hàng này thay từ mới.");
        win(wins + 1);
        next = fill(next.map((t, i) => (full.includes(i) ? undefined : t)));
      }
    } else {
      calls.forEach((c) => words.again(c));
      run.miss(heard, {
        free: true,
        text: calls.map((c) => c.text + " · " + c.meaning).join(", "),
      });
    }
    if (rival()) {
      play("boom");
      shake(document.querySelector(".rival"), 12);
      run.miss(read ?? heard, { text: "Phúc bingo trước, bạn mất một mạng." });
    }
    set({ tiles: next, calls: call(next), turn: turn + 1 });
  }
  useKey((key) => {
    if (key === " " && loud) speak(heard.text);
  });
  return (
    <div className="runGame">
      <RunHud run={run} label="Gọi từ" />
      <div className="calls" key={"calls" + turn}>
        {loud ? (
          <button disabled={still} onClick={() => speak(heard.text)}>
            <Volume2 aria-hidden="true" />
            Nghe lại
          </button>
        ) : (
          <strong>{heard.meaning}</strong>
        )}
        {read && (
          <>
            <small>hoặc</small>
            <strong>{read.meaning}</strong>
          </>
        )}
      </div>
      {arcade.started && !run.over && (
        <Fuse
          key={turn}
          clock={arcade.clock}
          seconds={Math.max(5, 12 - hits * 0.15)}
          end={() => answer()}
        />
      )}
      <div className="bingo">
        <div className="tiles" lang="en">
          {tiles.map(({ card, on }, i) => (
            <button
              key={card.id}
              disabled={still || on}
              className={on ? "marked" : ""}
              onClick={() => answer(i)}
            >
              {card.text}
            </button>
          ))}
          {!run.over && <Veil arcade={arcade} />}
        </div>
        <div className="rival">
          <img
            src={
              "/characters/phuc/" +
              (foe.length > 6 ? "happy" : "neutral") +
              ".webp"
            }
            alt=""
          />
          <b>Phúc</b>
          <div role="img" aria-label={"Phúc đã đánh dấu " + foe.length + " ô"}>
            {Array.from({ length: cells }, (_, i) => (
              <i key={i} className={foe.includes(i) ? "on" : ""} />
            ))}
          </div>
        </div>
      </div>
      <News
        run={run}
        hint="Mỗi lượt gọi hai từ, bạn chỉ lấy một. Chọn ô giúp đủ hàng ngang, dọc hoặc chéo trước Phúc."
      />
    </div>
  );
}

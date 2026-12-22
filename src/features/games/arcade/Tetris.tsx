import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowDownToLine, ArrowLeft, ArrowRight, RotateCw } from "lucide-react";
import { slip } from "../fx/fx";
import { beam, burst, glow, shake } from "../fx/sparks";
import { play } from "../fx/sound";
import { shuffle, speak, type Card, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { Fuse, Veil } from "./arcade";
import {
  add,
  bag,
  bare,
  cover,
  empty,
  ghost,
  hold,
  land,
  move,
  punish,
  relief,
  spin,
  squares,
  tray,
  wide,
  type Block,
  type Kind,
  type Offer,
  type Well,
} from "./blocks";
const ahead = 7;
/** One shape, drawn small. */
function Shape({ kind, gold }: Block) {
  const spots = squares({ kind, turn: 0 });
  const across = Math.max(...spots.map((s) => s[0])) + 1;
  const top = Math.min(...spots.map((s) => s[1]));
  return (
    <svg
      className="shape"
      viewBox={`${(across - 4) / 2} ${top} 4 2`}
      aria-hidden="true"
    >
      {spots.map(([x, y]) => (
        <rect
          key={x + ":" + y}
          className={gold ? "gold" : kind}
          x={x + 0.04}
          y={y + 0.04}
          width=".92"
          height=".92"
          rx=".16"
        />
      ))}
    </svg>
  );
}
type Line = {
  card: Card;
  words: string[];
  at: number;
  tray: Offer[];
};
/** Falling blocks, but only the right next word hands over a good one. */
export default function Tetris({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: Infinity });
  const { still, arcade } = run;
  const { slow } = arcade.clock;
  const [pull] = useState(bag);
  const [deck] = useState(() => shuffle(pool));
  const count = useRef(1);
  const ask = (card: Card): Line => {
    const words = card.text.split(" ");
    return { card, words, at: 0, tray: tray(words, pool, pull) };
  };
  const [line, write] = useState(() => ask(deck[0]));
  const [well, set] = useState<Well>(empty);
  const [burnt, burn] = useState(0);
  const { piece, queue, held, cells, lines } = well;
  const shade = ghost(well);
  const down = !!piece && piece.y === shade!.y;
  const pace = Math.max(130, 800 * 0.86 ** Math.floor(lines / 5));
  const cellAt = (x: number, y: number) =>
    document.querySelectorAll(".pit > i")[y * wide + x];
  /** Every change goes through here, so a full well is noticed. */
  function put(next: Well) {
    if (!next.lost) return set(next);
    play("boom");
    shake(document.querySelector(".pit"), 14);
    if (slow) return set(relief(next));
    set(next);
    run.lose();
  }
  function punished(from: Well) {
    glow(document.querySelector(".pit"), "#ff4766");
    play("crack");
    put(slow ? from : punish(from));
  }
  function choose(i: number) {
    const offer = line.tray[i];
    if (still || !offer || offer.used) return;
    if (queue.length >= ahead) {
      run.tell("Hàng chờ đầy rồi, xếp bớt khối đã.");
      return slip();
    }
    if (offer.word !== bare(line.words[line.at])) {
      run.miss(line.card, {
        free: true,
        text: "“" + offer.word + "” chưa tới lượt, đá trồi lên một hàng.",
      });
      return punished(well);
    }
    play("flip");
    const at = line.at + 1;
    const last = at === line.words.length;
    const clean = !run.missed.includes(line.card);
    put(add(well, { kind: offer.kind, gold: last && clean }));
    if (!last)
      return write({
        ...line,
        at,
        tray: line.tray.with(i, { ...offer, used: true }),
      });
    speak(line.card.text);
    if (clean)
      run.hit(
        line.card,
        document.querySelector(".saying"),
        line.words.length * 50,
      );
    else run.tell(line.card.text + " · " + line.card.meaning);
    write(ask(deck[count.current++ % deck.length]));
  }
  function drop() {
    if (still || !piece) return;
    const { well: next, full, at } = land(well);
    if (full.length) {
      for (const y of full) {
        beam(cellAt(0, y), cellAt(wide - 1, y));
        burst(cellAt(4, y), 10);
      }
      play(piece.gold || full.length > 3 ? "boom" : "zap");
      if (full.length > 2) shake(document.querySelector(".pit"), 8);
      run.bonus([100, 300, 500, 800][full.length - 1] ?? 800);
    } else play("knock", at[0][0]);
    put(next);
  }
  const steer = (dx: number, dy = 0) => still || set(move(well, dx, dy));
  function turn() {
    if (still || !piece) return;
    play("tap");
    set(spin(well));
  }
  function keep() {
    if (still) return;
    const next = hold(well);
    if (next === well) return slip();
    play("flip");
    put(next);
  }
  const live = useRef(() => {});
  useEffect(() => {
    live.current = () => {
      if (down) drop();
      else set(move(well, 0, 1));
    };
  });
  // Steering must not hold the block up, so x and turn are left out.
  useEffect(() => {
    if (still || slow || !piece) return;
    const id = setTimeout(
      () => live.current(),
      down ? Math.max(480, pace) : pace,
    );
    return () => clearTimeout(id);
  }, [still, slow, !piece, piece?.y, down, cells, pace]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (still || e.ctrlKey || e.altKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      const act = {
        arrowleft: () => steer(-1),
        arrowright: () => steer(1),
        arrowdown: () => steer(0, 1),
        arrowup: turn,
        x: turn,
        " ": drop,
        c: keep,
        shift: keep,
      }[k];
      const slides = /^arrow(left|right|down)$/.test(k);
      if (act) {
        if (slides || !e.repeat) act();
      } else if (/^[1-9]$/.test(k)) choose(+k - 1);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  /** Drag to steer, tap to turn, flick down to drop. */
  const grip = useRef<{ x: number; y: number; at: number; far?: boolean }>(
    undefined,
  );
  function drag(e: PointerEvent) {
    const from = grip.current;
    if (!from || still) return;
    const size = e.currentTarget.clientWidth / wide;
    const dx = Math.trunc((e.clientX - from.x) / size);
    const dy = Math.trunc((e.clientY - from.y) / size);
    if (dx) {
      steer(Math.sign(dx));
      grip.current = { ...from, x: from.x + Math.sign(dx) * size, far: true };
    } else if (dy > 0 && e.timeStamp - from.at > 220) {
      steer(0, 1);
      grip.current = { ...from, y: from.y + size, far: true };
    }
  }
  function release(e: PointerEvent) {
    const from = grip.current;
    grip.current = undefined;
    if (!from || still) return;
    const dy = e.clientY - from.y;
    if (dy > 40 && e.timeStamp - from.at < 260) drop();
    else if (!from.far && dy < 12) turn();
  }
  const look = new Map<string, string>();
  if (shade && !run.over)
    for (const [x, y] of cover(shade)) look.set(x + ":" + y, "ghost");
  if (piece && !run.over)
    for (const [x, y] of cover(piece))
      look.set(x + ":" + y, piece.gold ? "gold" : piece.kind);
  const waiting = arcade.started && !piece && !run.over;
  return (
    <div className="runGame tetris">
      <RunHud run={run} label="Khối rơi" />
      <div className="saying" key={line.card.id}>
        <strong>{line.card.meaning}</strong>
        <span lang="en">
          {line.words.map((w, i) => (
            <i
              key={i}
              className={i < line.at ? "on" : i === line.at ? "at" : ""}
            >
              {i < line.at ? w : ""}
            </i>
          ))}
        </span>
      </div>
      <div className="side">
        <button className="keep" disabled={still} onClick={keep}>
          <small>Giữ</small>
          {held && <Shape {...held} />}
        </button>
        <button aria-label="Xoay" disabled={still} onClick={turn}>
          <RotateCw />
        </button>
        <button
          aria-label="Sang trái"
          disabled={still}
          onClick={() => steer(-1)}
        >
          <ArrowLeft />
        </button>
      </div>
      <div
        className="pit"
        onPointerDown={(e) => {
          if ((e.target as Element).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          grip.current = { x: e.clientX, y: e.clientY, at: e.timeStamp };
        }}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={() => (grip.current = undefined)}
      >
        {cells.flatMap((r, y) =>
          r.map((c, x) => (
            <i
              key={y * wide + x}
              className={look.get(x + ":" + y) ?? (c as Kind | undefined)}
            />
          )),
        )}
        {waiting && (
          <p>
            Chọn từ tiếp theo
            <br />
            để có khối
          </p>
        )}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="side">
        <div className="line">
          <small>Tiếp theo</small>
          {queue.map((b, i) => (
            <Shape key={i} {...b} />
          ))}
        </div>
        <button aria-label="Thả xuống" disabled={still} onClick={drop}>
          <ArrowDownToLine />
        </button>
        <button
          aria-label="Sang phải"
          disabled={still}
          onClick={() => steer(1)}
        >
          <ArrowRight />
        </button>
      </div>
      <div className="offers" lang="en">
        {line.tray.map((o, i) => (
          <button
            key={line.card.id + i}
            disabled={still || o.used}
            className={o.used ? "used" : ""}
            onClick={(e) => {
              // Space must drop the block, not press this again.
              e.currentTarget.blur();
              choose(i);
            }}
          >
            <Shape kind={o.kind} />
            <span>
              <kbd>{i + 1}</kbd>
              {o.word}
            </span>
          </button>
        ))}
        {waiting && (
          <Fuse
            key={burnt + ":" + lines + ":" + run.played.length}
            clock={arcade.clock}
            seconds={burnt ? 4 : 8}
            end={() => {
              burn(burnt + 1);
              punished(well);
            }}
          />
        )}
      </div>
      <News
        run={run}
        hint="Chọn từ theo đúng thứ tự câu để lấy khối. Câu không sai thì khối cuối là vàng, chạm hàng nào nổ hàng đó."
      />
    </div>
  );
}

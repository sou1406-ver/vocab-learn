import { useEffect, useRef, useState } from "react";
import { Veil } from "../arcade/arcade";
import { burst, shake } from "../fx/sparks";
import { play } from "../fx/sound";
import { shuffle, speak, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { useKey } from "../Turn";
import { build, type Bridge as Way, type Tile } from "./run";
/** Land between two bridges, in planks. */
const land = 3;
/** Phúc never stops running, so the next plank has to lie in time. */
export default function Bridge({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade, hits } = run;
  const { slow } = arcade.clock;
  const [deal] = useState(() => {
    let left = shuffle(pool);
    const words = [...new Set(pool.flatMap((c) => c.text.split(" ")))];
    return () => {
      if (!left.length) left = shuffle(pool);
      return build(left.pop()!, shuffle(words).slice(0, 40));
    };
  });
  const [ways, plan] = useState<Way[]>(() => [deal(), deal(), deal()]);
  /** Where the first of these bridges starts, in planks from the start. */
  const [start, shift] = useState(land);
  /** The bridge being laid, and how many of its planks lie. */
  const [now, turn] = useState(0);
  const [laid, lay] = useState(0);
  /** Tiles of this pile that are used up. */
  const [used, use] = useState<number[]>([]);
  /** A cracked plank holds the hands for a moment. */
  const [hurt, crack] = useState<number>();
  const [fell, fall] = useState(false);
  const slipped = useRef(false);
  const pos = useRef(0);
  const world = useRef<HTMLDivElement>(null);
  const starts = ways.map((_, i) =>
    ways.slice(0, i).reduce((at, w) => at + w.planks.length + land, start),
  );
  const way = ways[now];
  const plank = way.planks[laid];
  const edge = starts[now] + laid;
  const pace = Math.max(1.4, 4.5 - hits * 0.16);
  function put(tile: Tile, right: boolean) {
    const next = laid + 1;
    crack(undefined);
    if (next < way.planks.length) {
      use([...used, tile.key]);
      return lay(next);
    }
    use([]);
    if (right && !slipped.current) {
      // The further ahead of Phúc it is done, the more it is worth.
      const early = Math.max(0, Math.round(edge + 1 - pos.current));
      run.hit(
        way.card,
        document.querySelector(".runner"),
        way.planks.length * 30 + early * 30,
      );
      speak(way.card.text);
    } else run.tell(way.card.text + " · " + way.card.meaning, !slipped.current);
    slipped.current = false;
    lay(0);
    if (now === 0) return turn(1);
    // The bridge far behind is gone, and a new one waits ahead.
    const [old, ...rest] = ways;
    plan([...rest, deal()]);
    shift(start + old.planks.length + land);
  }
  const busy = still || fell || hurt !== undefined;
  function choose(tile?: Tile) {
    if (!tile || busy || used.includes(tile.key)) return;
    if (tile.word === plank) {
      play("knock", laid * 2);
      return put(tile, true);
    }
    play("crack");
    shake(document.querySelector(".river"), 5);
    slipped.current = true;
    crack(tile.key);
    run.miss(way.card, {
      free: true,
      text: "“" + tile.word + "” chưa tới lượt, hoặc là ván gãy.",
    });
  }
  useEffect(() => {
    if (hurt === undefined) return;
    const id = setTimeout(() => crack(undefined), 900);
    return () => clearTimeout(id);
  }, [hurt]);
  const live = useRef(() => {});
  useEffect(() => {
    live.current = () => {
      play("fall");
      burst(document.querySelector(".runner"), 16, ["#76b9fb", "#fffaf0"]);
      slipped.current = true;
      run.miss(way.card, {
        text: "Hụt chân! Chỗ này là “" + plank + "”.",
      });
      fall(true);
    };
  });
  useEffect(() => {
    if (!fell || still) return;
    const id = setTimeout(() => {
      fall(false);
      put(
        way.pile.find((t) => !used.includes(t.key) && t.word === plank)!,
        false,
      );
    }, 900);
    return () => clearTimeout(id);
  });
  useEffect(() => {
    if (still || fell) return;
    let frame = 0;
    let before = performance.now();
    function tick(t: number) {
      const dt = Math.min(0.05, (t - before) / 1000);
      before = t;
      const gap = edge - pos.current;
      // Plenty of planks ahead: sprint. Close to the edge: slow down.
      const speed = gap > 3 ? 3.4 : gap > 1.2 ? 1.2 : 1 / pace;
      const limit = slow ? edge - 0.35 : edge + 0.05;
      pos.current = Math.min(limit, pos.current + speed * dt);
      world.current?.style.setProperty("--at", String(pos.current));
      if (!slow && pos.current >= edge + 0.04) return live.current();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [still, fell, edge, slow, pace]);
  useKey((key) => choose(way.pile[key === "0" ? 9 : Number(key) - 1]));
  return (
    <div className="runGame">
      <RunHud run={run} label="Phúc chạy" />
      <p className="heard" key={way.card.id}>
        {way.card.meaning}
      </p>
      <div className="river" ref={world}>
        <div lang="en">
          {[-6, ...starts].map((from, i) => {
            const w = ways[i - 1];
            const end = w ? from + w.planks.length : from;
            return (
              <div key={from}>
                {w?.planks.map((p, k) => (
                  <b
                    key={k}
                    style={{ left: `calc(var(--cell) * ${from + k})` }}
                    className={
                      i - 1 < now || (i - 1 === now && k < laid) ? "laid" : ""
                    }
                  >
                    {i - 1 < now || (i - 1 === now && k < laid) ? p : ""}
                  </b>
                ))}
                <i
                  style={{
                    left: `calc(var(--cell) * ${end})`,
                    width: `calc(var(--cell) * ${i ? land : 6 + start})`,
                  }}
                />
              </div>
            );
          })}
        </div>
        <img
          className={"runner" + (fell ? " fallen" : still ? "" : " running")}
          src={"/characters/phuc/" + (fell ? "surprised" : "neutral") + ".webp"}
          alt=""
        />
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="choose" lang="en">
        {way.pile.map((t) => (
          <button
            key={way.card.id + t.key}
            disabled={still || fell || used.includes(t.key)}
            className={
              used.includes(t.key) ? "used" : hurt === t.key ? "broken" : ""
            }
            onClick={() => choose(t)}
          >
            {t.word}
          </button>
        ))}
      </div>
      <News
        run={run}
        hint="Ghép cả câu từ đống ván. Có hai tấm ván gãy không thuộc câu. Xong càng sớm càng nhiều điểm."
      />
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { audible, drum } from "../ear/sound";
import { burst } from "../fx/sparks";
import { play } from "../fx/sound";
import { speak, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { useKey } from "../Turn";
import { stream } from "../words";
import { Veil } from "./arcade";
import { measure, type Measure } from "./stress";
type Bar = Measure & {
  key: number;
  /** Beat on which the first syllable meets the line. */
  at: number;
  /** What was hit on each syllable so far. */
  hits: (boolean | undefined)[];
  closed?: boolean;
};
/** How far off the beat a tap may be, in beats. */
const near = 0.46;
const ahead = 7;
/** Every syllable is a beat; the strong one wants the strong drum. */
export default function Beat({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 4 });
  const { still, arcade, hits } = run;
  const { slow } = arcade.clock;
  const [words] = useState(() => stream(pool));
  const [deal] = useState(
    () => () => measure(words.next((c) => !!measure(c)))!,
  );
  const [time, pass] = useState(0);
  const [bars, write] = useState<Bar[]>(() => [
    { ...deal(), key: 0, at: 5, hits: [] },
  ]);
  const [pad, press] = useState<{ strong: boolean; right: boolean }>();
  const beat = (slow ? 1.05 : Math.max(0.4, 0.72 - hits * 0.012)) * 1000;
  const told = useRef(-1);
  const drummed = useRef(0);
  /** Marks a word that is over, one way or the other. */
  function close(bar: Bar) {
    const spot = document.querySelector(".hitLine");
    const strong = "tiếng thứ " + (bar.strong + 1) + " mạnh";
    if (bar.hits.length === bar.size && bar.hits.every(Boolean))
      run.hit(bar.card, spot, bar.size * 60);
    else {
      words.again(bar.card);
      run.miss(bar.card, {
        text: bar.card.text + " " + bar.card.ipa + " · " + strong,
      });
    }
  }
  function advance(ms: number) {
    const now = time + ms / beat;
    pass(now);
    if (Math.floor(now) > drummed.current) {
      drummed.current = Math.floor(now);
      drum(drummed.current % 4 === 0);
    }
    let changed = false;
    const next = bars
      .filter((b) => b.at + b.size + 2 > now)
      .map((b) => {
        if (b.closed || now <= b.at + b.size - 1 + near) return b;
        changed = true;
        const done = { ...b, closed: true };
        close(done);
        return done;
      });
    const last = next.at(-1) ?? bars.at(-1)!;
    if (last.at + last.size + 2 < now + ahead) {
      changed = true;
      next.push({
        ...deal(),
        key: last.key + 1,
        at: last.at + last.size + 2,
        hits: [],
      });
    }
    if (changed || next.length !== bars.length) write(next);
    const coming = next.find((b) => !b.closed);
    if (coming && coming.key !== told.current && coming.at - now < 3.2) {
      told.current = coming.key;
      speak(coming.card.text, 0.85);
    }
  }
  const live = useRef(advance);
  useEffect(() => {
    live.current = advance;
  });
  useEffect(() => {
    if (still) return;
    let frame = 0;
    let before = performance.now();
    function tick(t: number) {
      live.current(Math.min(60, t - before));
      before = t;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [still]);
  function tap(strong: boolean) {
    if (still) return;
    play(strong ? "thud" : "tap");
    const bar = bars.find(
      (b) => !b.closed && time > b.at - near && time < b.at + b.size - 1 + near,
    );
    const i = bar ? Math.round(time - bar.at) : -1;
    if (!bar || i < 0 || i >= bar.size || bar.hits[i] !== undefined)
      return press({ strong, right: false });
    const right = strong === (i === bar.strong);
    const marks = [...bar.hits];
    marks[i] = right;
    press({ strong, right });
    if (right)
      burst(document.querySelector(".hitLine"), strong ? 14 : 6, [
        strong ? "#ff4766" : "#ffda50",
      ]);
    write(bars.map((b) => (b === bar ? { ...b, hits: marks } : b)));
  }
  useEffect(() => {
    if (!pad) return;
    const id = setTimeout(() => press(undefined), 160);
    return () => clearTimeout(id);
  }, [pad]);
  useKey((key, e) => {
    if (["ArrowLeft", "f", "F"].includes(key)) tap(false);
    else if (["ArrowRight", "j", "J"].includes(key)) tap(true);
    else return;
    e.preventDefault();
  });
  const now = bars.find((b) => !b.closed);
  return (
    <div className="runGame">
      <RunHud run={run} label="Nhịp nhanh" />
      <div className="track" data-beat={Math.floor(time) & 1}>
        <i className="hitLine" />
        {bars.map((b) => (
          <div
            key={b.key}
            className="bar"
            style={{ left: `calc(24% + var(--step) * ${b.at - time})` }}
          >
            <strong lang="en">{b.card.text}</strong>
            <small>{b.card.meaning}</small>
            {Array.from({ length: b.size }, (_, i) => (
              <b
                key={i}
                style={{ left: `calc(var(--step) * ${i})` }}
                className={
                  (b.closed || b.hits[i] !== undefined
                    ? i === b.strong
                      ? "strong "
                      : "weak "
                    : "") +
                  (b.hits[i]
                    ? "ok"
                    : b.hits[i] === false || b.closed
                      ? "no"
                      : "")
                }
              />
            ))}
          </div>
        ))}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="drums">
        {[false, true].map((strong) => (
          <button
            key={String(strong)}
            disabled={still}
            className={
              (strong ? "strong" : "weak") +
              (pad?.strong === strong ? (pad.right ? " ok" : " no") : "")
            }
            onPointerDown={() => tap(strong)}
          >
            {strong ? "MẠNH" : "nhẹ"}
            <small>{strong ? "phím →" : "phím ←"}</small>
          </button>
        ))}
      </div>
      <News
        run={run}
        hint={
          audible() || !now
            ? "Mỗi tiếng là một nhịp. Tiếng nhấn thì gõ MẠNH, các tiếng khác gõ nhẹ."
            : "Máy không có giọng đọc. Nhìn dấu ˈ trước tiếng mạnh: " +
              now.card.ipa
        }
      />
    </div>
  );
}

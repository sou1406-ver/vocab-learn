import { useRef, useState } from "react";
import { Veil } from "../arcade/arcade";
import { play } from "../fx/sound";
import type { RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { useKey } from "../Turn";
import { stream } from "../words";
import { claimer } from "./deal";
/** Time is the only life: right answers add seconds, wrong ones burn them. */
export default function Verdict({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: Infinity, seconds: 40 });
  const { still, hits, arcade } = run;
  const [words] = useState(() => stream(pool));
  const [deal] = useState(() =>
    claimer(words, pool, pool.find((c) => c.lines)?.id.split(":")[0] ?? ""),
  );
  const [stack, turn] = useState(() => [deal(), deal()]);
  const [gone, fling] = useState<{ key: number; way: number; text: string }>();
  const [drag, pull] = useState(0);
  const start = useRef<number>(undefined);
  const count = useRef(0);
  const [now, next] = stack;
  function say(value: boolean) {
    if (still) return;
    pull(0);
    play("flip");
    fling({ key: ++count.current, way: value ? 1 : -1, text: now.text });
    if (value === now.truth) {
      run.hit(now.card, document.querySelector(".swipe"));
      run.gain(Math.max(0.6, 3 - hits * 0.06));
    } else {
      words.again(now.card);
      run.miss(now.card, { text: now.fix });
      run.gain(-5);
    }
    turn([next, deal()]);
  }
  useKey((key) => {
    if (key === "ArrowLeft") say(false);
    if (key === "ArrowRight") say(true);
  });
  return (
    <div className="runGame">
      <RunHud run={run} label="Đếm giờ" />
      <div className="deck">
        <div className="blankCard under" aria-hidden="true" />
        <div
          key={count.current + now.text}
          className="blankCard swipe"
          style={{ transform: `translateX(${drag}px) rotate(${drag / 18}deg)` }}
          onPointerDown={(e) => {
            if ((e.target as Element).closest("button")) return;
            start.current = e.clientX;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (start.current !== undefined && !still)
              pull(e.clientX - start.current);
          }}
          onPointerUp={() => {
            start.current = undefined;
            if (Math.abs(drag) > 60) say(drag > 0);
            else pull(0);
          }}
          onPointerCancel={() => {
            start.current = undefined;
            pull(0);
          }}
        >
          <small>{now.ask}</small>
          <p lang="en">{now.text}</p>
          {now.claim && <b>{now.claim}</b>}
        </div>
        {gone && (
          <div
            key={gone.key}
            className={"blankCard flung" + (gone.way > 0 ? " yes" : " no")}
            aria-hidden="true"
          >
            <p>{gone.text}</p>
          </div>
        )}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="decide">
        <button disabled={still} onClick={() => say(false)}>
          ✕ Sai
        </button>
        <button disabled={still} onClick={() => say(true)}>
          ✓ Đúng
        </button>
      </div>
      <News
        run={run}
        hint="Quẹt trái là Sai, phải là Đúng. Đúng thì được thêm giờ, sai mất 5 giây."
      />
    </div>
  );
}

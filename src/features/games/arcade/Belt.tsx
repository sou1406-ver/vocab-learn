import { useEffect, useRef, useState } from "react";
import { play } from "../fx/sound";
import type { RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { useKey } from "../Turn";
import { Veil } from "./arcade";
import { stage, type Bin, type Box } from "./sorting";
/** Boxes sorted before the bins change. */
const shift = 10;
type Parcel = Box & { key: number; seconds: number };
export default function Belt({ finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade, hits } = run;
  const { slow } = arcade.clock;
  const [turn, next] = useState(0);
  const [now, open] = useState(() => stage(0));
  const [line, roll] = useState<Parcel[]>([]);
  const [sorted, count] = useState(0);
  const [flash, light] = useState<{ bin: string; right: boolean }>();
  const made = useRef(0);
  const dealt = useRef(0);
  const seconds = Math.max(4.2, 10 - hits * 0.13);
  const [front] = line;
  useEffect(() => {
    if (still || line.length >= (slow ? 3 : 5)) return;
    const id = setTimeout(
      () => {
        const box = now.boxes[dealt.current++ % now.boxes.length];
        roll([...line, { ...box, key: ++made.current, seconds }]);
      },
      line.length ? seconds * 270 : 250,
    );
    return () => clearTimeout(id);
  }, [line, still, slow, now, seconds]);
  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => light(undefined), 320);
    return () => clearTimeout(id);
  }, [flash]);
  function done(rest: Parcel[]) {
    if (sorted + 1 < shift) {
      count(sorted + 1);
      return roll(rest);
    }
    play("go");
    dealt.current = 0;
    count(0);
    next(turn + 1);
    open(stage(turn + 1));
    roll([]);
  }
  function sort(bin?: Bin) {
    if (!bin || !front || still) return;
    const right = bin.id === front.bin;
    const at = document.querySelector(`[data-bin="${bin.id}"]`);
    play("thud");
    light({ bin: bin.id, right });
    if (right) run.hit(front.card, at);
    else {
      const home = now.bins.find((b) => b.id === front.bin)!;
      run.miss(front.card, { text: front.card.text + " → " + home.name });
    }
    done(line.slice(1));
  }
  useKey((key) => {
    const i = ["ArrowLeft", "ArrowDown", "ArrowRight"].indexOf(key);
    sort(now.bins[i < 0 ? Number(key) - 1 : i]);
  });
  return (
    <div className="runGame">
      <RunHud run={run} label="Băng chạy" />
      <div className={"belt" + (slow ? " landed" : "")} data-paused={still}>
        {line.map((p, i) => (
          <strong
            key={p.key}
            lang="en"
            className={i ? "" : "front"}
            style={{
              animationDuration: p.seconds + "s",
              ...(slow && { left: 74 - i * 34 + "%" }),
            }}
            onAnimationEnd={() => {
              if (still) return;
              run.miss(p.card, { text: "Rơi khỏi băng: " + p.card.text });
              done(line.filter((o) => o !== p));
            }}
          >
            {p.card.text}
          </strong>
        ))}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="bins" key={turn}>
        {now.bins.map((bin, i) => (
          <button
            key={bin.id}
            data-bin={bin.id}
            disabled={still}
            className={
              flash?.bin === bin.id ? (flash.right ? "right" : "wrong") : ""
            }
            onClick={() => sort(bin)}
          >
            <small>{["←", "↓", "→"][i]}</small>
            <strong>{bin.name}</strong>
            {bin.note && <span lang="en">{bin.note}</span>}
          </button>
        ))}
      </div>
      <News
        run={run}
        hint="Bỏ thùng đi đầu (viền vàng) vào đúng ngăn. Cứ 10 thùng là đổi cách phân loại."
      />
    </div>
  );
}

import { slip as nudge } from "../fx/fx";
import { play } from "../fx/sound";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import Challenge from "../Challenge";
import { ClockButtons } from "../clock";
import { shuffle, type Card, type RoundProps } from "../game";
import { useArcade, Veil, type Arcade } from "./arcade";
function Well({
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
  const [target] = useState(() => card.text.split(/\s+/));
  const [queue, line] = useState(() => shuffle(target));
  const [placed, place] = useState<(string | undefined)[]>([]);
  const [column, slide] = useState(Math.floor(target.length / 2));
  const [drops, count] = useState(0);
  const [slips, slip] = useState(0);
  const { paused, slow } = arcade.clock;
  const over = result !== undefined;
  const [block, ...rest] = queue;
  function land(at = column) {
    if (over || paused) return;
    count(drops + 1);
    if (!placed[at] && target[at] === block) {
      const next = [...placed];
      next[at] = block;
      place(next);
      play("knock", next.filter(Boolean).length * 2);
      line(rest);
      if (!rest.length) answer(true);
    } else if (slips) answer(false);
    else {
      slip(1);
      nudge();
      line([...rest, block]);
    }
  }
  const go = (by: number) =>
    slide(Math.max(0, Math.min(target.length - 1, column + by)));
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (over || paused) return;
      if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowDown") land();
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const width = 100 / target.length + "%";
  return (
    <>
      <p className="heard">{card.meaning}</p>
      <div
        className={"well" + (slow ? " landed" : "")}
        data-paused={paused}
        lang="en"
      >
        {target.map((word, i) => (
          <button
            key={i}
            style={{ width }}
            className={i === column && !over ? "aim" : ""}
            disabled={over || paused}
            aria-label={"Thả vào ô " + (i + 1)}
            onClick={() => {
              slide(i);
              land(i);
            }}
          >
            <b className={placed[i] ? "right" : over ? "wrong" : ""}>
              {placed[i] ?? (over ? word : "")}
            </b>
          </button>
        ))}
        {!over && block && arcade.started && (
          <strong
            key={drops}
            style={{ width, left: (column * 100) / target.length + "%" }}
            onAnimationEnd={() => land()}
          >
            {block}
          </strong>
        )}
        {!over && <Veil arcade={arcade} />}
      </div>
      {!over && (
        <>
          <div className="helpers">
            <button aria-label="Sang trái" onClick={() => go(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Thả xuống" onClick={() => land()}>
              <ArrowDown />
              Thả
            </button>
            <button aria-label="Sang phải" onClick={() => go(1)}>
              <ArrowRight />
            </button>
          </div>
          <p className="message" role="status">
            {slips
              ? "Sai chỗ rồi. Sai thêm một lần là hỏng câu này."
              : "Đưa từng từ vào đúng vị trí trong câu, hoặc chạm thẳng vào ô."}
          </p>
        </>
      )}
    </>
  );
}
export default function Tetris(props: RoundProps) {
  const arcade = useArcade();
  return (
    <Challenge {...props}>
      {(turn) => (
        <>
          <div className="gameTools end">
            <ClockButtons
              clock={arcade.clock}
              label="Khối rơi"
              disabled={!arcade.started || turn.result !== undefined}
            />
          </div>
          <Well {...turn} arcade={arcade} />
        </>
      )}
    </Challenge>
  );
}

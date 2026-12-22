import { slip as nudge } from "../fx/fx";
import { play } from "../fx/sound";
import { useState } from "react";
import { ArrowUp, CornerUpLeft, CornerUpRight } from "lucide-react";
import Challenge from "../Challenge";
import { audible } from "../ear/sound";
import { go, start, type Move, type Route, type Spot } from "../bank/streets";
import type { RoundProps } from "../game";
import { useKey } from "../Turn";
import Heard from "./Heard";
const blocks = [
  "tree",
  "church",
  "house",
  "school",
  "bank",
  "tree",
  "store",
  "flower",
  "house",
  "hospital",
  "tree",
  "factory",
  "flower",
  "store",
  "house",
  "tree",
];
const at = (n: number) => 40 + n * 80;
const line = (spots: Spot[]) =>
  spots.map((p) => at(p.x) + "," + at(p.y)).join(" ");
const keys: Record<string, Move> = {
  ArrowUp: "forward",
  ArrowLeft: "left",
  ArrowRight: "right",
};
function Town({
  card,
  answer,
  result,
}: {
  card: Route;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [trail, walk] = useState([start]);
  const [slipped, slip] = useState(false);
  const [peeked, peek] = useState(false);
  const over = result !== undefined;
  const route = card.moves.reduce(
    (path, m) => [...path, go(path[path.length - 1], m)],
    [start],
  );
  const here = trail[trail.length - 1];
  function move(m: Move) {
    if (over) return;
    if (m !== card.moves[trail.length - 1]) {
      if (slipped) answer(false);
      else {
        slip(true);
        nudge();
      }
      return;
    }
    walk([...trail, go(here, m)]);
    play("step");
    if (trail.length === card.moves.length) answer(!peeked);
  }
  useKey((key, e) => {
    if (!keys[key] || over) return;
    // Arrows steer Linh here, they must not scroll the page too.
    e.preventDefault();
    move(keys[key]);
  });
  return (
    <>
      <Heard
        text={card.text}
        read={over || peeked || !audible()}
        show={() => peek(true)}
        hint="Nghe chỉ đường rồi đưa Linh đi đúng lối."
      />
      <svg
        className={"town" + (result === false && !peeked ? " astray" : "")}
        viewBox="0 0 400 400"
        role="img"
        aria-label="Bản đồ thị trấn"
      >
        {[0, 1, 2, 3, 4].map((n) => (
          <g key={n} className="road">
            <path d={"M" + at(n) + " 12V388"} />
            <path d={"M12 " + at(n) + "H388"} />
          </g>
        ))}
        {blocks.map((name, i) => (
          <image
            key={i}
            href={"/objects/" + name + ".webp"}
            x={at(i % 4) + 18}
            y={at(Math.floor(i / 4)) + 18}
            width="44"
            height="44"
          />
        ))}
        <polyline className="trail" points={line(trail)} />
        {over && <polyline className="route" points={line(route)} />}
        {over && (
          <circle
            className="goal"
            cx={at(card.end.x)}
            cy={at(card.end.y)}
            r="17"
          />
        )}
        <g
          className="walker"
          style={{
            transform:
              "translate(" +
              at(here.x) +
              "px," +
              at(here.y) +
              "px) rotate(" +
              here.turn * 90 +
              "deg)",
          }}
        >
          <path d="M0 -19 14 14 0 7 -14 14Z" />
        </g>
      </svg>
      {!over && (
        <>
          <div className="steer">
            <button onClick={() => move("left")}>
              <CornerUpLeft />
              Rẽ trái
            </button>
            <button onClick={() => move("forward")}>
              <ArrowUp />
              Thẳng 1 ô
            </button>
            <button onClick={() => move("right")}>
              <CornerUpRight />
              Rẽ phải
            </button>
          </div>
          <p className="message" role="status">
            {slipped
              ? "Lối đó dẫn sang vũ trụ lạ! Sai lần nữa là lạc."
              : "Mũi tên là hướng Linh đang nhìn. Máy tính dùng được phím mũi tên."}
          </p>
        </>
      )}
    </>
  );
}
export default function Directions(props: RoundProps) {
  return (
    <Challenge {...props}>
      {({ card, answer, result }) => (
        <Town card={card as Route} answer={answer} result={result} />
      )}
    </Challenge>
  );
}

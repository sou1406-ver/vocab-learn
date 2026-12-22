import { useState } from "react";
import Challenge from "../Challenge";
import type { Card, RoundProps } from "../game";
import { times, type Tensed, type Time } from "../bank/tenses";
import { useKey } from "../Turn";
const stops = Object.keys(times) as Time[];
function Machine({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const { when, time, who, forms, rest } = card as Tensed;
  // Start on a wrong stop, so leaving the lever alone never wins.
  const [at, pull] = useState<Time>(
    () => stops.filter((s) => s !== time)[Math.floor(Math.random() * 2)],
  );
  const over = result !== undefined;
  useKey((key) => {
    if (over) return;
    const i = stops.indexOf(at);
    if (key === "ArrowLeft" && i > 0) pull(stops[i - 1]);
    if (key === "ArrowRight" && i < 2) pull(stops[i + 1]);
  });
  return (
    <>
      <div className="blankCard">
        <p lang="en">
          {who} <mark>{forms[over ? time : at]}</mark> {rest} <b>{when}</b>.
        </p>
        {over ? card.meaning : "Gạt cần để động từ khớp với “" + when + "”."}
      </div>
      <div className="lever" data-at={over ? time : at}>
        <i aria-hidden="true" />
        {stops.map((s) => (
          <button
            key={s}
            disabled={over}
            aria-pressed={at === s}
            className={
              over ? (s === time ? "right" : s === at ? "wrong" : "") : ""
            }
            onClick={() => pull(s)}
          >
            {times[s]}
          </button>
        ))}
      </div>
      {!over && (
        <button className="action" onClick={() => answer(at === time)}>
          Khởi động máy thời gian
        </button>
      )}
    </>
  );
}
export default function Tense(props: RoundProps) {
  return <Challenge {...props}>{(turn) => <Machine {...turn} />}</Challenge>;
}

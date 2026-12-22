import { shake } from "../fx/sparks";
import { play } from "../fx/sound";
import { useState, type CSSProperties } from "react";
import Challenge from "../Challenge";
import { Keyboard } from "../kit";
import type { Card, RoundProps } from "../game";
const steps = 6;
function Portal({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const word = card.text.toLowerCase();
  const [tried, add] = useState<string[]>([]);
  const wrong = tried.filter((k) => !word.includes(k)).length;
  function press(key: string) {
    if (tried.includes(key)) return;
    const next = [...tried, key];
    add(next);
    if (word.includes(key)) play("coin", next.length);
    else {
      play("door");
      shake(document.querySelector(".portal"), 5);
    }
    if ([...word].every((l) => next.includes(l))) answer(true);
    else if (next.filter((k) => !word.includes(k)).length === steps)
      answer(false);
  }
  return (
    <>
      <div
        className="portal"
        style={{ "--shut": wrong / steps } as CSSProperties}
      >
        <img src="/games/gate-bg.webp" alt="" />
        <div className="gateway" aria-hidden="true">
          <i />
          <i />
        </div>
      </div>
      <h2>{card.meaning}</h2>
      <div className="blanks" lang="en">
        {[...word].map((l, i) => {
          const found = tried.includes(l);
          return (
            <i
              key={i}
              className={found ? "" : result === false ? "late" : "empty"}
            >
              {found || result === false ? l : ""}
            </i>
          );
        })}
      </div>
      {result === undefined && (
        <>
          <p className="message" role="status">
            {wrong
              ? "Cổng đang khép. Còn " + (steps - wrong) + " lần đoán sai."
              : "Đoán từng chữ. Sai 6 lần là cổng đóng."}
          </p>
          <Keyboard
            press={press}
            marks={Object.fromEntries(
              tried.map((k) => [k, word.includes(k) ? "hit" : "miss"]),
            )}
          />
        </>
      )}
    </>
  );
}
export default function Gate(props: RoundProps) {
  return <Challenge {...props}>{(turn) => <Portal {...turn} />}</Challenge>;
}

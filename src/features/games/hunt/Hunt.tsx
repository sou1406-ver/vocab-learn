import { useState } from "react";
import Challenge from "../Challenge";
import type { Card, RoundProps } from "../game";
import { field, path, size } from "./deal";
function Board({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [{ letters, cells }] = useState(() => field(card.text));
  const [start, pick] = useState<number>();
  const [end, stop] = useState<number>();
  const [notice, say] = useState("");
  const done = result !== undefined;
  function tap(i: number) {
    say("");
    if (start === undefined || i === start) {
      pick(start === i ? undefined : i);
      return;
    }
    const ids = path(start, i);
    if (ids.length !== card.text.length) {
      say(
        "Chọn đúng " +
          card.text.length +
          " ô liền nhau theo hướng →, ↓ hoặc ↘.",
      );
      pick(undefined);
      return;
    }
    stop(i);
    answer(ids.map((j) => letters[j]).join("") === card.text.toUpperCase());
  }
  const highlight =
    result && start !== undefined && end !== undefined
      ? path(start, end)
      : cells;
  return (
    <>
      <h2>
        {card.meaning} · {card.text.length} chữ
      </h2>
      <p className="message" role="status">
        {done
          ? "Đáp án được tô vàng."
          : notice ||
            (start === undefined
              ? "Chạm chữ đầu rồi chữ cuối theo hướng →, ↓ hoặc ↘."
              : "Chọn chữ cuối hoặc chạm lại để bỏ chọn.")}
      </p>
      <div className="huntGrid">
        {letters.map((l, i) => (
          <button
            disabled={done}
            key={i}
            aria-label={
              l +
              ", hàng " +
              (Math.floor(i / size) + 1) +
              ", cột " +
              ((i % size) + 1)
            }
            className={
              (done ? highlight.includes(i) : start === i) ? "lit" : ""
            }
            onClick={() => tap(i)}
          >
            {l}
          </button>
        ))}
      </div>
      {!done && (
        <button className="peek" onClick={() => answer(false)}>
          Xem đáp án · không tính điểm
        </button>
      )}
    </>
  );
}
export default function Hunt(props: RoundProps) {
  return <Challenge {...props}>{(turn) => <Board {...turn} />}</Challenge>;
}

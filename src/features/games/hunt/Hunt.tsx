import { useRef, useState, type PointerEvent } from "react";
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
  const [over, hover] = useState<number>();
  const drag = useRef<number>(undefined);
  const [notice, say] = useState("");
  const done = result !== undefined;
  function tap(i: number) {
    say("");
    if (start === undefined || i === start) {
      pick(start === i ? undefined : i);
      return;
    }
    choose(start, i);
  }
  function choose(from: number, i: number) {
    hover(undefined);
    const ids = path(from, i);
    if (ids.length !== card.text.length) {
      say(
        "Chọn đúng " +
          card.text.length +
          " ô liền nhau theo hướng →, ↓ hoặc ↘.",
      );
      pick(undefined);
      return;
    }
    pick(from);
    stop(i);
    answer(ids.map((j) => letters[j]).join("") === card.text.toUpperCase());
  }
  function cell(e: PointerEvent) {
    const id = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-cell]")?.dataset.cell;
    return id === undefined ? undefined : Number(id);
  }
  function move(e: PointerEvent) {
    const i = cell(e);
    if (drag.current !== undefined && i !== undefined && i !== drag.current)
      pick(drag.current);
    if (start !== undefined) hover(i);
  }
  function release(e: PointerEvent) {
    const from = drag.current,
      i = cell(e);
    drag.current = undefined;
    // A tap on one cell is handled by its click.
    if (done || from === undefined || i === from) return;
    if (i === undefined) pick(undefined);
    else choose(from, i);
  }
  const line = start === undefined ? [] : path(start, end ?? over ?? start);
  const chosen = line.length || start === undefined ? line : [start];
  const highlight = done && !result ? cells : chosen;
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
              ? "Kéo qua từ, hoặc chạm chữ đầu rồi chữ cuối (→, ↓, ↘)."
              : "Chọn chữ cuối hoặc chạm lại để bỏ chọn.")}
      </p>
      <div
        className="huntGrid"
        onPointerDown={(e) => {
          say("");
          drag.current = cell(e);
        }}
        onPointerMove={done ? undefined : move}
        onPointerUp={release}
        onPointerCancel={() => {
          drag.current = undefined;
          pick(undefined);
        }}
      >
        {letters.map((l, i) => (
          <button
            disabled={done}
            key={i}
            data-cell={i}
            aria-label={
              l +
              ", hàng " +
              (Math.floor(i / size) + 1) +
              ", cột " +
              ((i % size) + 1)
            }
            className={
              highlight.includes(i)
                ? "lit"
                : done && chosen.includes(i)
                  ? "off"
                  : ""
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

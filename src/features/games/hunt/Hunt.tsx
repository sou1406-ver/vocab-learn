import { good, slip } from "../fx/fx";
import { useRef, useState, type PointerEvent } from "react";
import type { Card, RoundProps } from "../game";
import { useReaction } from "../reaction";
import { Dots } from "../Turn";
import { field, path, size } from "./deal";
export default function Hunt({ cards, finish }: RoundProps) {
  const [{ letters, spots, secret }] = useState(() =>
    field(
      cards.map((c) => c.text.toLowerCase()),
      cards[0].lines?.map((l) => l.en) ?? [],
    ),
  );
  const [found, find] = useState<Record<string, boolean>>({});
  const [start, pick] = useState<number>();
  const [over, hover] = useState<number>();
  const drag = useRef<number>(undefined);
  const [notice, say] = useState("");
  const where = (c: Card) => spots[c.text.toLowerCase()];
  const done = cards.every((c) => c.id in found);
  const lit = cards.filter((c) => c.id in found).flatMap(where);
  const line = start === undefined ? [] : path(start, over ?? start);
  useReaction(done ? "happy" : "neutral");
  function tap(i: number) {
    if (start === undefined || i === start) {
      say("");
      return pick(start === i ? undefined : i);
    }
    choose(start, i);
  }
  function choose(from: number, to: number) {
    hover(undefined);
    pick(undefined);
    const ids = path(from, to);
    const word = ids.map((i) => letters[i]).join("");
    const card = cards.find(
      (c) => !(c.id in found) && c.text.toUpperCase() === word,
    );
    if (card) {
      find({ ...found, [card.id]: true });
      good(document.querySelector(`[data-cell="${to}"]`));
      say("✓ " + card.text + " · " + card.meaning);
    } else {
      slip();
      say(
        ids.length < 2
          ? "Chọn các ô liền nhau theo hướng →, ↓ hoặc ↘."
          : "“" + word.toLowerCase() + "” không phải từ cần tìm.",
      );
    }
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
  return (
    <>
      <div className="gameHud">
        <strong>
          {Object.keys(found).length} / {cards.length} từ
        </strong>
        <span>{Object.values(found).filter(Boolean).length * 100} điểm</span>
      </div>
      <Dots marks={cards.map((c) => found[c.id])} />
      <div className="hunt">
        <div
          className={"huntGrid" + (done ? " told" : "")}
          style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
          onPointerDown={(e) => {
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
                line.includes(i) || i === start
                  ? "lit"
                  : lit.includes(i)
                    ? "found"
                    : ""
              }
              onClick={() => tap(i)}
            >
              {l}
            </button>
          ))}
        </div>
        <ul className="clues">
          {cards.map((c) => (
            <li key={c.id} className={c.id in found ? "off" : ""}>
              {c.meaning}
              {c.id in found ? (
                <b lang="en">{c.text}</b>
              ) : (
                <button
                  aria-label={"Xem đáp án: " + c.meaning}
                  onClick={() => find({ ...found, [c.id]: false })}
                >
                  {c.text.length} chữ · Xem
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
      {done ? (
        <>
          {secret && (
            <p className="original secret">
              <small>Câu bí mật từ các chữ thừa</small>
              <br />
              <span lang="en">{secret}</span>
            </p>
          )}
          <button
            className="action"
            autoFocus
            onClick={() => finish(cards.filter((c) => !found[c.id]))}
          >
            Xem kết quả
          </button>
        </>
      ) : (
        <p className="message" role="status">
          {notice ||
            "Kéo qua từ, hoặc chạm chữ đầu rồi chữ cuối. Tìm hết thì chữ thừa ghép thành câu bí mật."}
        </p>
      )}
    </>
  );
}

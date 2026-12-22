import { useState } from "react";
import Challenge from "../Challenge";
import { names } from "../../episode/content";
import { shuffle, type RoundProps } from "../game";
import type { Line } from "../../../data/episode";
function Scene({
  lines,
  answer,
  result,
}: {
  lines: Line[];
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [mixed] = useState(() => {
    let out = shuffle(lines);
    while (out.every((l, i) => l === lines[i])) out = shuffle(lines);
    return out;
  });
  const [order, set] = useState<Line[]>([]);
  const over = result !== undefined;
  return (
    <>
      <p className="message">
        {over
          ? "Thứ tự đúng trong tập:"
          : "Chạm các câu theo đúng thứ tự trong tập. Chạm lại để bỏ."}
      </p>
      <div className="lineup">
        {(over ? lines : mixed).map((l, i) => {
          const at = order.indexOf(l);
          return (
            <button
              key={l.id}
              disabled={over}
              className={
                over ? (at === i ? "right" : "wrong") : at < 0 ? "" : "chosen"
              }
              onClick={() =>
                set(at < 0 ? [...order, l] : order.filter((o) => o !== l))
              }
            >
              <b>{at < 0 ? "" : at + 1}</b>
              <span>
                <small>{names[l.speaker]}</small>
                <span lang="en">{l.en}</span>
                {over && <small>{l.vi}</small>}
              </span>
            </button>
          );
        })}
      </div>
      {!over && (
        <div className="helpers">
          <button onClick={() => answer(false)}>Xem đáp án</button>
          <button
            className="primary"
            disabled={order.length < lines.length}
            onClick={() => answer(order.every((l, i) => l === lines[i]))}
          >
            Kiểm tra
          </button>
        </div>
      )}
    </>
  );
}
export default function Order(props: RoundProps) {
  return (
    <Challenge {...props}>
      {({ card, answer, result }) => (
        <Scene lines={card.lines!} answer={answer} result={result} />
      )}
    </Challenge>
  );
}

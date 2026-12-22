import { useState } from "react";
import type { Card, RoundProps } from "../game";
import Challenge from "../Challenge";
import { dialogue, pieces } from "./deal";
function Line({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const line = dialogue(card);
  const [tokens] = useState(() => pieces(line));
  const [selected, set] = useState<number[]>([]);
  const done = result !== undefined;
  const target = line.trim().split(/\s+/);
  return (
    <>
      <h2>{card.cue!.vi}</h2>
      {!done && (
        <p className="message">
          Ghép lại lời thoại gốc. Chạm từ đã chọn để gỡ.
        </p>
      )}
      {(!done || selected.length > 0) && (
        <div className="wordStrip assembled">
          {selected.length
            ? selected.map((id, i) => (
                <button
                  key={id}
                  disabled={done}
                  className={
                    done ? (tokens[id] === target[i] ? "fits" : "off") : ""
                  }
                  onClick={() => set(selected.filter((i) => i !== id))}
                >
                  {tokens[id]}
                </button>
              ))
            : "Câu của bạn…"}
        </div>
      )}
      {done ? (
        <p className="original">
          <small>Lời thoại gốc</small>
          <br />
          <span lang="en">{line}</span>
        </p>
      ) : (
        <>
          <div className="wordStrip available">
            {tokens.map((t, i) => (
              <button
                key={i}
                disabled={selected.includes(i)}
                onClick={() => set([...selected, i])}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="helpers">
            <button onClick={() => answer(false)}>Xem đáp án</button>
            <button
              className="primary"
              disabled={selected.length !== tokens.length}
              onClick={() =>
                answer(
                  selected.map((i) => tokens[i]).join(" ") ===
                    line.trim().replace(/\s+/g, " "),
                )
              }
            >
              Kiểm tra
            </button>
          </div>
        </>
      )}
    </>
  );
}
export default function Sentence(props: RoundProps) {
  return <Challenge {...props}>{(turn) => <Line {...turn} />}</Challenge>;
}

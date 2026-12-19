import { useReaction } from "../reaction";
import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { LetterSlotsInput } from "../../../lib/LetterSlotsInput";
import type { Card, RoundProps } from "../game";

import { names } from "../../episode/content";

export default function Cloze({ cards, finish }: RoundProps) {
  const [index, advance] = useState(0);
  const [missed, record] = useState<Card[]>([]);
  const [value, set] = useState("");
  const [hint, help] = useState(false);
  const [result, mark] = useState<"correct" | "wrong" | "skip">();
  const card = cards[index];
  const { before, after, form, vi, speaker } = card.cue!;
  const correct = result === "correct";
  useReaction(
    correct
      ? "happy"
      : result === "wrong"
        ? "surprised"
        : result === "skip"
          ? "annoyed"
          : "neutral",
  );

  function next() {
    const errors = correct && !hint ? missed : [...missed, card];
    if (index + 1 === cards.length) return finish(errors);
    record(errors);
    set("");
    mark(undefined);
    help(false);
    advance(index + 1);
  }
  return (
    <div className="cloze">
      <div className="gameHud">
        <strong>
          Câu {index + 1} / {cards.length}
        </strong>
        <span>{100 * (index - missed.length)} điểm</span>
      </div>
      <div className="cue">
        <div className="cueCast">
          <img
            alt=""
            src={
              "/characters/" +
              (speaker === "narrator" ? "pet" : speaker) +
              (correct
                ? "/happy.webp"
                : result
                  ? "/surprised.webp"
                  : "/neutral.webp")
            }
          />
          <b>{names[speaker]}</b>
        </div>
        <p lang="en">
          {before}
          <mark>{result ? form : "…"}</mark>
          {after}
        </p>
        <div>{vi}</div>
      </div>
      {result ? (
        <>
          <p className="message" role="status">
            {correct
              ? "Đúng rồi!"
              : result === "skip"
                ? "Đáp án là " + form + "."
                : "Bạn gõ “" + value + "”. Đáp án là " + form + "."}{" "}
            <br />
            {card.text} · {card.meaning}
          </p>
          <button className="action" onClick={next}>
            {index + 1 === cards.length ? "Xem kết quả" : "Tiếp tục"}
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim())
              mark(
                value.trim().toLowerCase() === form.toLowerCase()
                  ? "correct"
                  : "wrong",
              );
          }}
        >
          <label htmlFor="missing">Gõ từ còn thiếu</label>
          <LetterSlotsInput
            key={index}
            id="missing"
            answer={form}
            value={value}
            onChange={set}
          />
          <button className="action" disabled={!value.trim()}>
            Kiểm tra
          </button>
          <div className="helpers">
            <button type="button" onClick={() => help(true)} disabled={hint}>
              <Lightbulb />
              Gợi ý
            </button>
            <button type="button" onClick={() => mark("skip")}>
              Xem đáp án
            </button>
          </div>
          <p className="message" role="status">
            {hint
              ? "Bắt đầu bằng “" + form[0] + "” · " + card.meaning
              : "Dùng gợi ý hoặc xem đáp án sẽ không tính điểm câu này."}
          </p>
        </form>
      )}
    </div>
  );
}

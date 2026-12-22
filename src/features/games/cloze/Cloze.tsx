import { useReaction } from "../reaction";
import { Hud, TurnEnd } from "../Turn";
import { useEffect, useState } from "react";
import { Lightbulb, Volume2 } from "lucide-react";
import { LetterSlotsInput } from "../../../lib/LetterSlotsInput";
import { foreign, speak, type Card, type RoundProps } from "../game";
import { ClockButtons, useClock } from "../clock";
import { dialogue } from "../sentence/deal";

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
  const clock = useClock();
  const line = dialogue(card);
  const lead = /\w/.test(before) ? before : after;
  useEffect(() => {
    speak(result ? line : lead);
    return () => window.speechSynthesis?.cancel();
  }, [result, line, lead]);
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
      <Hud
        label="Câu"
        cards={cards}
        index={index}
        missed={missed}
        result={result && correct && !hint}
      >
        <ClockButtons clock={clock} label="15 giây" disabled={!!result} />
      </Hud>
      {!result && !hint && !clock.slow && (
        <div className="fuse" data-paused={clock.paused} aria-hidden="true">
          <i key={index} onAnimationEnd={() => help(true)} />
        </div>
      )}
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
          <button
            aria-label="Nghe lại câu thoại"
            disabled={!window.speechSynthesis}
            onClick={() => speak(result ? line : lead)}
          >
            <Volume2 />
          </button>
        </div>
        <p lang="en">
          {before}
          <mark>{result ? form : "…"}</mark>
          {after}
        </p>
        <div>{vi}</div>
      </div>
      {result ? (
        <TurnEnd
          won={correct}
          title={
            correct
              ? "Đúng rồi!"
              : result === "skip"
                ? "Đáp án là " + form
                : "Bạn gõ “" + value.trim() + "”, đáp án là " + form
          }
          card={card}
          note={
            correct && hint ? "Đã dùng gợi ý nên không tính điểm." : undefined
          }
          last={index + 1 === cards.length}
          next={next}
        />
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
            {foreign(value)
              ? "Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ từ tiếng Anh nhé."
              : hint
                ? "Bắt đầu bằng “" + form[0] + "” · " + card.meaning
                : "Hết giờ sẽ hiện gợi ý. Dùng gợi ý thì câu này không tính điểm."}
          </p>
        </form>
      )}
    </div>
  );
}

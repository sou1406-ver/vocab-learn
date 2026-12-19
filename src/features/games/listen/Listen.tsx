import { useReaction } from "../reaction";
import { useState, useEffect, useRef } from "react";
import { Volume2, Radio } from "lucide-react";
import { questions, type Card, type RoundProps } from "../game";

export default function Listen({ cards, finish }: RoundProps) {
  const [rounds] = useState(() => questions(cards));
  const [index, setIndex] = useState(0);
  const [missed, record] = useState<Card[]>([]);
  const [choice, choose] = useState<Card>();
  const [heard, setHeard] = useState(false);
  const [show, reveal] = useState(false);
  const [error, fail] = useState(false);
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  const { answer, options } = rounds[index];
  useReaction(
    choice
      ? choice === answer
        ? "happy"
        : "surprised"
      : show
        ? "annoyed"
        : "neutral",
  );

  const supported =
    !!window.speechSynthesis && !!window.SpeechSynthesisUtterance;
  function stop() {
    current.current = null;
    window.speechSynthesis?.cancel();
  }
  useEffect(() => stop, []);
  function play(rate: number) {
    stop();
    fail(false);
    const voice = new SpeechSynthesisUtterance(answer.text);
    current.current = voice;
    voice.lang = "en-US";
    voice.rate = rate;
    voice.onstart = () => {
      if (current.current === voice) setHeard(true);
    };
    voice.onerror = () => {
      if (current.current === voice) fail(true);
    };
    speechSynthesis.speak(voice);
  }
  function next() {
    stop();
    const errors = choice === answer && !show ? missed : [...missed, answer];
    if (index + 1 === cards.length) return finish(errors);
    record(errors);
    choose(undefined);
    setHeard(false);
    reveal(false);
    fail(false);
    setIndex(index + 1);
  }
  return (
    <div className="radioGame">
      <div className="gameHud">
        <strong>
          Lượt {index + 1} / {cards.length}
        </strong>
        <span>{100 * (index - missed.length)} điểm</span>
      </div>
      <div className="radioPanel">
        <Radio size={40} aria-hidden="true" />
        <h2>{show || choice ? answer.text : "Nghe và chọn nghĩa"}</h2>
        <div className="helpers">
          <button disabled={!supported} onClick={() => play(1)}>
            <Volume2 />
            {heard ? "Nghe lại" : "Nghe từ"}
          </button>
          <button disabled={!supported} onClick={() => play(0.75)}>
            Chậm 0,75×
          </button>
        </div>
      </div>
      {(!supported || error) && (
        <p role="alert">
          Máy chưa phát được âm thanh. Bạn có thể xem từ để chơi tiếp.
        </p>
      )}
      {options.map((c, i) => (
        <button
          key={c.id}
          disabled={!!choice || (!heard && !show)}
          className={
            "radioOption " +
            (choice && c === answer ? "right" : choice === c ? "wrong" : "")
          }
          onClick={() => choose(c)}
        >
          <b>{i + 1}</b>
          {c.meaning}
        </button>
      ))}
      {choice ? (
        <>
          <p role="status" className="message">
            {choice === answer ? "Đúng rồi!" : "Chưa đúng."} {answer.text} ·{" "}
            {answer.meaning}
          </p>
          <button className="action" onClick={next}>
            {index + 1 === cards.length ? "Xem kết quả" : "Tiếp tục"}
          </button>
        </>
      ) : show ? (
        <p className="message">
          Chọn nghĩa để luyện thêm. Lượt này không tính điểm.
        </p>
      ) : (
        <button className="peek" onClick={() => reveal(true)}>
          Xem từ · không tính điểm
        </button>
      )}
    </div>
  );
}

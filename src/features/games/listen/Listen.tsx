import { useReaction } from "../reaction";
import { Hud, TurnEnd, useKey } from "../Turn";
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
  function play(rate: number, text = answer.text) {
    stop();
    fail(false);
    const voice = new SpeechSynthesisUtterance(text);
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
    if (supported) play(1, rounds[index + 1].answer.text);
  }
  const ready = !choice && (heard || show);
  useKey((key) => {
    if (ready && options[Number(key) - 1]) choose(options[Number(key) - 1]);
  });
  return (
    <div className="radioGame">
      <Hud
        cards={cards}
        index={index}
        missed={missed}
        result={choice && choice === answer && !show}
      />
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
          disabled={!ready}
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
        <TurnEnd
          won={choice === answer}
          card={answer}
          note={
            choice === answer && show
              ? "Đã xem từ nên không tính điểm."
              : undefined
          }
          last={index + 1 === cards.length}
          next={next}
        />
      ) : show ? (
        <p className="message">
          Chọn nghĩa để luyện thêm. Lượt này không tính điểm.
        </p>
      ) : (
        <>
          <p className="message">
            {heard ? "Chọn nghĩa của từ vừa nghe." : "Nghe từ để mở đáp án."}
          </p>
          <button className="peek" onClick={() => reveal(true)}>
            Xem từ · không tính điểm
          </button>
        </>
      )}
    </div>
  );
}

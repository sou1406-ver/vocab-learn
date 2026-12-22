import { useReaction } from "../reaction";
import { Hud, TurnEnd } from "../Turn";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { ClockButtons, useClock } from "../clock";
import { questions, type Card, type RoundProps } from "../game";
import type { FieldState } from "./phaserField";
export default function Catch({ cards, finish }: RoundProps) {
  const [rounds] = useState(() => questions(cards));
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [missed, setMissed] = useState<Card[]>([]);
  const clock = useClock();
  const { paused, pause, slow } = clock;
  const [loaded, ready] = useState(false);
  const [failure, fail] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const { answer, options } = rounds[index];
  const correct = options.findIndex((c) => c.id === answer.id);
  useReaction(
    choice === null
      ? "neutral"
      : choice === correct
        ? "happy"
        : choice === -1
          ? "annoyed"
          : "surprised",
  );

  const state = useRef<FieldState>({ options, correct, choice, paused, slow });
  useLayoutEffect(() => {
    state.current = { options, correct, choice, paused, slow };
  });
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let closed = false;
    const choose = (i: number) => {
      if (!state.current.paused) setChoice((prev) => prev ?? i);
    };
    import("./phaserField")
      .then(({ mountField }) => {
        if (!closed && field.current)
          cleanup = mountField(
            field.current,
            () => state.current,
            choose,
            () => ready(true),
          );
      })
      .catch(() => {
        if (!closed) fail(true);
      });
    return () => {
      closed = true;
      cleanup?.();
    };
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        !loaded ||
        e.repeat ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        choice !== null
      )
        return;
      if (e.key === "Escape") pause(!paused);
      if (!paused && ["1", "2", "3"].includes(e.key))
        setChoice(Number(e.key) - 1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [paused, loaded, choice]);
  function next() {
    const mistakes = correct === choice ? missed : [...missed, answer];
    if (index === cards.length - 1) return finish(mistakes);
    setMissed(mistakes);
    setIndex(index + 1);
    setChoice(null);
    pause(false);
  }
  return (
    <div className="catchGame">
      <Hud
        cards={cards}
        index={index}
        missed={missed}
        result={choice === null ? undefined : choice === correct}
      >
        <ClockButtons
          clock={clock}
          label="8,5 giây"
          disabled={choice !== null}
        />
      </Hud>
      <h2>{answer.meaning}</h2>
      <div className="alley">
        <div className="field" aria-hidden="true" ref={field} />
        {(!loaded || (paused && choice === null)) && (
          <div className="veil">
            {failure ? (
              "Không tải được trò chơi. Kiểm tra mạng rồi thử lại."
            ) : loaded ? (
              <button onClick={() => pause(false)}>Chơi tiếp</button>
            ) : (
              "Đang chuẩn bị sân chơi…"
            )}
          </div>
        )}
      </div>
      <div className="lanes">
        {options.map((c, i) => (
          <button
            key={i}
            disabled={!loaded || paused || choice !== null}
            className={
              choice === null
                ? ""
                : i === correct
                  ? "right"
                  : choice === i
                    ? "wrong"
                    : ""
            }
            onClick={() => setChoice(i)}
          >
            <small>{i + 1}</small>
            {c.text}
          </button>
        ))}
      </div>
      {choice === null ? (
        <p className="message">
          Chạm từ đúng<span className="keys"> hoặc bấm phím 1, 2, 3</span>.
        </p>
      ) : (
        <TurnEnd
          won={choice === correct}
          title={
            choice === correct
              ? "Hứng đúng!"
              : choice === -1
                ? "Hết giờ!"
                : "Chưa đúng"
          }
          card={answer}
          last={index === cards.length - 1}
          next={next}
        />
      )}
    </div>
  );
}

import { play } from "../fx/sound";
import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import Challenge from "../Challenge";
import { ClockButtons, useClock, type Clock } from "../clock";
import { speak, type Card, type RoundProps } from "../game";
import { dialogue } from "../sentence/deal";
import { useKey } from "../Turn";
import { flights } from "./deal";
function Sky({
  card,
  options,
  clock,
  first,
  answer,
  result,
}: {
  card: Card;
  options: Card[];
  clock: Clock;
  first: boolean;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [picked, pick] = useState<Card>();
  const [shown, show] = useState(false);
  const { paused, slow } = clock;
  const [started, start] = useState(!first);
  const line = dialogue(card);
  const done = result !== undefined;
  useEffect(() => {
    if (started) speak(line);
    return () => window.speechSynthesis?.cancel();
  }, [started, line]);
  function choose(c: Card) {
    if (done || paused) return;
    pick(c);
    answer(c === card && !shown);
  }
  useKey((key) => {
    const c = options[Number(key) - 1];
    if (c) choose(c);
  });
  return (
    <>
      <div className="gameTools">
        <button disabled={!window.speechSynthesis} onClick={() => speak(line)}>
          <Volume2 />
          Nghe lại
        </button>
        <button
          disabled={!window.speechSynthesis}
          onClick={() => speak(line, 0.75)}
        >
          0,75×
        </button>
        <ClockButtons
          clock={clock}
          label="9 giây"
          disabled={done || !started}
        />
      </div>
      <p className="heard" lang={done || shown ? "en" : undefined}>
        {done || shown ? line : "Bắt đúng từ có trong câu vừa nghe."}
        {done && <small lang="vi">{card.cue!.vi}</small>}
      </p>
      <div
        className={"sky" + (done || slow ? " landed" : "")}
        data-paused={paused}
      >
        {options.map((c, i) => (
          <button
            key={c.id}
            lang="en"
            style={{ top: 3 + i * 25 + "%", animationDelay: i * 0.5 + "s" }}
            disabled={done || paused}
            className={
              done ? (c === card ? "right" : c === picked ? "wrong" : "") : ""
            }
            onAnimationEnd={() => {
              if (i === options.length - 1) answer(false);
            }}
            onClick={() => choose(c)}
          >
            <small>{i + 1}</small>
            {c.cue!.form.toLowerCase()}
          </button>
        ))}
        {paused && !done && (
          <div className="veil">
            <button
              onClick={() => {
                start(true);
                play("go");
                clock.pause(false);
              }}
            >
              {started ? "Chơi tiếp" : "Bắt đầu nghe"}
            </button>
          </div>
        )}
      </div>
      {!done && started && (
        <button className="peek" disabled={shown} onClick={() => show(true)}>
          Xem câu · không tính điểm
        </button>
      )}
    </>
  );
}
export default function Fly(props: RoundProps) {
  const [rounds] = useState(() => flights(props.cards));
  const clock = useClock(false);
  return (
    <Challenge {...props}>
      {({ index, ...turn }) => (
        <Sky
          {...turn}
          first={index === 0}
          options={rounds[index]}
          clock={clock}
        />
      )}
    </Challenge>
  );
}

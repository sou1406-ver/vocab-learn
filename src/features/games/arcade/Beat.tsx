import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import Challenge from "../Challenge";
import { ClockButtons } from "../clock";
import { shuffle, speak, type Card, type RoundProps } from "../game";
import { audible, drum } from "../ear/sound";
import { useArcade, Veil, type Arcade } from "./arcade";
const rest = 2;
function Track({
  card,
  cards,
  index,
  arcade,
  answer,
  result,
}: {
  card: Card;
  cards: Card[];
  index: number;
  arcade: Arcade;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [loop] = useState(() => {
    const others = shuffle(cards.filter((c) => c.id !== card.id)).slice(0, 4);
    const mixed = shuffle([card, ...others.slice(1)]);
    return [others[0], ...mixed];
  });
  const [beat, count] = useState(-rest);
  const { paused, slow } = arcade.clock;
  const over = result !== undefined;
  const now = beat < 0 ? undefined : loop[Math.floor(beat / 2) % loop.length];
  const last = beat >= loop.length * 4;
  useEffect(() => {
    if (arcade.started) speak(card.text);
  }, [arcade.started, card.text]);
  useEffect(() => {
    if (paused || over) return;
    if (last) return answer(false);
    const id = setTimeout(
      () => {
        drum((beat + rest) % 2 === 1);
        count(beat + 1);
      },
      slow ? 1100 : 680 - index * 25,
    );
    return () => clearTimeout(id);
  }, [beat, paused, over, slow, last, index, answer]);
  return (
    <>
      <div className="stageLight" data-beat={beat & 1}>
        <strong lang="en" className={over ? (result ? "right" : "wrong") : ""}>
          {over ? card.text : (now?.text ?? "…")}
        </strong>
        {!over && <Veil arcade={arcade} />}
      </div>
      {!over && (
        <>
          <button
            className="action catchIt"
            disabled={paused || !now}
            onClick={() => answer(now === card)}
          >
            Bắt!
          </button>
          <div className="helpers">
            <button disabled={!audible()} onClick={() => speak(card.text)}>
              <Volume2 />
              Nghe lại từ cần bắt
            </button>
          </div>
          <p className="message" role="status">
            {audible()
              ? "Bấm Bắt đúng lúc từ vừa nghe hiện lên theo nhịp."
              : "Máy không phát được giọng đọc. Hãy bắt từ nghĩa là “" +
                card.meaning +
                "”."}
          </p>
        </>
      )}
    </>
  );
}
export default function Beat(props: RoundProps) {
  const arcade = useArcade();
  return (
    <Challenge {...props}>
      {(turn) => (
        <>
          <div className="gameTools end">
            <ClockButtons
              clock={arcade.clock}
              label="Nhịp nhanh"
              disabled={!arcade.started || turn.result !== undefined}
            />
          </div>
          <Track {...turn} cards={props.cards} arcade={arcade} />
        </>
      )}
    </Challenge>
  );
}

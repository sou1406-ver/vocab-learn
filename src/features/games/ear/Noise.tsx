import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import Challenge from "../Challenge";
import { Choices } from "../kit";
import { names } from "../../episode/content";
import { shuffle, type Card, type RoundProps } from "../game";
import { dialogue } from "../sentence/deal";
import { audible, garbled } from "./sound";
function Call({
  card,
  cards,
  answer,
  result,
}: {
  card: Card;
  cards: Card[];
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const { before, after, form, vi, speaker } = card.cue!;
  const [options] = useState(() =>
    shuffle([
      form.toLowerCase(),
      ...shuffle([...new Set(cards.map((c) => c.cue!.form.toLowerCase()))])
        .filter((w) => w !== form.toLowerCase())
        .slice(0, 3),
    ]),
  );
  const [read, show] = useState(!audible());
  const stop = useRef(() => {});
  function play() {
    stop.current();
    if (audible()) stop.current = garbled(before, after);
  }
  useEffect(() => {
    if (audible()) stop.current = garbled(before, after);
    return () => stop.current();
  }, [before, after]);
  return (
    <>
      <div className="call">
        <img
          alt=""
          src={
            "/characters/" +
            (speaker === "narrator" ? "pet" : speaker) +
            "/neutral.webp"
          }
        />
        <div>
          <b>{names[speaker]}</b>
          {read || result !== undefined ? (
            <p lang="en">
              {result === undefined ? (
                <>
                  {before}
                  <mark className="static">▒▒▒</mark>
                  {after}
                </>
              ) : (
                dialogue(card)
              )}
            </p>
          ) : (
            <p>Một từ bị tiếng rè che mất. Từ đó là gì?</p>
          )}
          {(read || result !== undefined) && <small>{vi}</small>}
        </div>
      </div>
      <div className="helpers">
        <button disabled={!audible()} onClick={play}>
          <Volume2 />
          Nghe lại
        </button>
        <button
          disabled={read || result !== undefined}
          onClick={() => show(true)}
        >
          Xem câu
        </button>
      </div>
      <Choices
        lang="en"
        options={options}
        right={form.toLowerCase()}
        answer={answer}
        result={result}
      />
    </>
  );
}
export default function Noise(props: RoundProps) {
  return (
    <Challenge {...props}>
      {(turn) => <Call {...turn} cards={props.cards} />}
    </Challenge>
  );
}

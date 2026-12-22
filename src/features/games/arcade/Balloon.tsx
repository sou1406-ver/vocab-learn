import { burst } from "../fx/sparks";
import { play } from "../fx/sound";
import { useState } from "react";
import Challenge from "../Challenge";
import { ClockButtons } from "../clock";
import { shuffle, type Card, type RoundProps } from "../game";
import { useKey } from "../Turn";
import { useArcade, Veil, type Arcade } from "./arcade";
function Air({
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
  const [options] = useState(() =>
    shuffle([
      card,
      ...shuffle(cards.filter((c) => c.meaning !== card.meaning)).slice(0, 3),
    ]),
  );
  const [picked, pick] = useState<Card>();
  const { paused, slow } = arcade.clock;
  const over = result !== undefined;
  function shoot(c?: Card, at?: Element | null) {
    if (!c || over || paused) return;
    pick(c);
    play("pop");
    burst(at, 14, ["#fffaf0", "#cd1238", "#ffda50"]);
    answer(c === card);
  }
  useKey((key) => {
    const i = Number(key) - 1;
    shoot(options[i], document.querySelectorAll(".air > button")[i]);
  });
  return (
    <>
      <h2>{card.meaning}</h2>
      <div
        className={"air" + (over || slow ? " landed" : "")}
        data-paused={paused}
      >
        {options.map((c, i) => (
          <button
            key={c.id}
            lang="en"
            disabled={over || paused}
            className={
              over ? (c === card ? "right" : c === picked ? "popped" : "") : ""
            }
            style={{
              left: i * 25 + "%",
              animationDuration: 9 - index * 0.5 + "s",
              animationDelay: ((i * 7) % 4) * 0.45 + "s",
            }}
            onClick={(e) => shoot(c, e.currentTarget)}
            onAnimationEnd={() => {
              if (c === card) answer(false);
            }}
          >
            {c.text}
          </button>
        ))}
        {!over && <Veil arcade={arcade} />}
      </div>
    </>
  );
}
export default function Balloon(props: RoundProps) {
  const arcade = useArcade();
  return (
    <Challenge {...props}>
      {(turn) => (
        <>
          <div className="gameTools end">
            <ClockButtons
              clock={arcade.clock}
              label="Bóng bay"
              disabled={!arcade.started || turn.result !== undefined}
            />
          </div>
          <Air {...turn} cards={props.cards} arcade={arcade} />
        </>
      )}
    </Challenge>
  );
}

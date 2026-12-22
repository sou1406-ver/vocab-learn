import { play } from "../fx/sound";
import { useState } from "react";
import Challenge from "../Challenge";
import { ClockButtons } from "../clock";
import type { Card, RoundProps } from "../game";
import { groupOf, type Group } from "../bank/groups";
import { useKey } from "../Turn";
import { useArcade, Veil, type Arcade } from "./arcade";
function Line({
  card,
  bins,
  index,
  arcade,
  answer,
  result,
}: {
  card: Card;
  bins: Group[];
  index: number;
  arcade: Arcade;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [picked, pick] = useState<Group>();
  const { paused, slow } = arcade.clock;
  const over = result !== undefined;
  const home = groupOf(card.text);
  function sort(bin?: Group) {
    if (!bin || over || paused) return;
    pick(bin);
    play("thud");
    answer(bin === home);
  }
  useKey((key) => sort(bins[Number(key) - 1]));
  return (
    <>
      <div
        className={"belt" + (slow || over ? " landed" : "")}
        data-paused={paused}
      >
        <strong
          lang="en"
          style={{ animationDuration: 8 - index * 0.45 + "s" }}
          onAnimationEnd={() => answer(false)}
        >
          {card.text}
        </strong>
        {!over && <Veil arcade={arcade} />}
      </div>
      <div className="bins">
        {bins.map((bin, i) => (
          <button
            key={bin.id}
            disabled={over || paused}
            className={
              over
                ? bin === home
                  ? "right"
                  : bin === picked
                    ? "wrong"
                    : ""
                : ""
            }
            onClick={() => sort(bin)}
          >
            <small>{i + 1}</small>
            <strong lang="en">{bin.text}</strong>
            {bin.meaning}
          </button>
        ))}
      </div>
    </>
  );
}
export default function Belt(props: RoundProps) {
  const arcade = useArcade();
  const [bins] = useState(() => [
    ...new Set(props.cards.map((c) => groupOf(c.text))),
  ]);
  return (
    <Challenge {...props}>
      {(turn) => (
        <>
          <div className="gameTools end">
            <ClockButtons
              clock={arcade.clock}
              label="Băng chạy"
              disabled={!arcade.started || turn.result !== undefined}
            />
          </div>
          <Line {...turn} bins={bins} arcade={arcade} />
        </>
      )}
    </Challenge>
  );
}

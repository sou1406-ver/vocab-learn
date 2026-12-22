import { useRef, useState } from "react";
import { useKey } from "../Turn";
import Challenge from "../Challenge";
import { ClockButtons } from "../clock";
import type { Card, RoundProps } from "../game";
import type { Claim } from "../bank/claims";
import { Fuse, useArcade, Veil, type Arcade } from "../arcade/arcade";
import { statements } from "./deal";
function Statement({
  card,
  claim,
  truth,
  arcade,
  answer,
  result,
}: {
  card: Card;
  /** A Vietnamese meaning to check, when the episode has no statements. */
  claim?: string;
  truth: boolean;
  arcade: Arcade;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const start = useRef<number>(undefined);
  const over = result !== undefined;
  const { paused } = arcade.clock;
  const say = (value: boolean) => {
    if (!over && !paused) answer(value === truth);
  };
  useKey((key) => {
    if (key === "ArrowLeft") say(false);
    if (key === "ArrowRight") say(true);
  });
  return (
    <>
      {!over && (
        <Fuse clock={arcade.clock} seconds={10} end={() => answer(false)} />
      )}
      <div
        className="blankCard swipe"
        onPointerDown={(e) => {
          start.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const moved = e.clientX - (start.current ?? e.clientX);
          if (Math.abs(moved) > 50) say(moved > 0);
        }}
      >
        <p>
          <span lang="en">{card.text}</span>
          {claim && " = " + claim}
        </p>
        {over
          ? (truth ? "Đúng. " : "Sai. ") + card.meaning
          : claim
            ? "Từ và nghĩa có khớp không?"
            : "Chuyện này có xảy ra trong tập không?"}
        {!over && <Veil arcade={arcade} />}
      </div>
      <div className="decide">
        {[false, true].map((value) => (
          <button
            disabled={over || paused}
            key={String(value)}
            data-answer={over && value === truth}
            onClick={() => say(value)}
          >
            {value ? "✓ Đúng" : "✕ Sai"}
          </button>
        ))}
      </div>
      {!over && (
        <p className="message">
          Vuốt trái là Sai, phải là Đúng. Bàn phím: ← và →.
        </p>
      )}
    </>
  );
}
export default function Verdict(props: RoundProps) {
  const arcade = useArcade();
  const [claims] = useState(() => statements(props.cards));
  return (
    <Challenge {...props}>
      {({ index, card, ...turn }) => {
        const told = "truth" in card;
        return (
          <>
            <div className="gameTools end">
              <ClockButtons
                clock={arcade.clock}
                label="10 giây"
                disabled={!arcade.started || turn.result !== undefined}
              />
            </div>
            <Statement
              {...turn}
              card={card}
              arcade={arcade}
              claim={told ? undefined : claims[index]}
              truth={
                told ? (card as Claim).truth : card.meaning === claims[index]
              }
            />
          </>
        );
      }}
    </Challenge>
  );
}

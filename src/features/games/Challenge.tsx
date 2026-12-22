import { useReaction } from "./reaction";
import { Hud, TurnEnd } from "./Turn";
import { useState, type ReactNode } from "react";
import type { Card, RoundProps } from "./game";
type Turn = {
  card: Card;
  index: number;
  answer: (correct: boolean) => void;
  result: boolean | undefined;
};
export default function Challenge({
  cards,
  finish,
  children,
}: RoundProps & { children: (turn: Turn) => ReactNode }) {
  const [index, next] = useState(0);
  const [result, answer] = useState<boolean>();
  const [errors, remember] = useState<Card[]>([]);
  const card = cards[index];
  useReaction(
    result === undefined ? "neutral" : result ? "happy" : "surprised",
  );

  function proceed() {
    const missed = result ? errors : [...errors, card];
    if (index + 1 === cards.length) return finish(missed);
    remember(missed);
    answer(undefined);
    next(index + 1);
  }
  return (
    <div className="challenge">
      <Hud cards={cards} index={index} missed={errors} result={result} />
      <div key={index}>{children({ card, index, answer, result })}</div>
      {result !== undefined && (
        <TurnEnd
          won={result}
          card={card}
          last={index + 1 === cards.length}
          next={proceed}
        />
      )}
    </div>
  );
}

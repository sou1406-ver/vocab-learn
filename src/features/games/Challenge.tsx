import { useReaction } from "./reaction";
import { Hud, TurnEnd } from "./Turn";
import { useState, type ReactNode } from "react";
import type { Card, RoundProps } from "./game";
type Turn = {
  card: Card;
  index: number;
  missed: Card[];
  answer: (correct: boolean) => void;
  result: boolean | undefined;
};
export default function Challenge({
  cards,
  finish,
  children,
  lives = Infinity,
  title,
}: RoundProps & {
  /** This many mistakes end the round; cards never reached count as missed. */
  lives?: number;
  /** What a finished turn is called, when it is not right or wrong. */
  title?: (won: boolean) => string;
  children: (turn: Turn) => ReactNode;
}) {
  const [index, next] = useState(0);
  const [result, answer] = useState<boolean>();
  const [errors, remember] = useState<Card[]>([]);
  const card = cards[index];
  useReaction(
    result === undefined ? "neutral" : result ? "happy" : "surprised",
  );

  function proceed() {
    const missed = result ? errors : [...errors, card];
    if (index + 1 === cards.length || missed.length === lives)
      return finish([...missed, ...cards.slice(index + 1)]);
    remember(missed);
    answer(undefined);
    next(index + 1);
  }
  return (
    <div className="challenge">
      <Hud cards={cards} index={index} missed={errors} result={result} />
      <div key={index}>
        {children({ card, index, missed: errors, answer, result })}
      </div>
      {result !== undefined && (
        <TurnEnd
          won={result}
          title={title?.(result)}
          card={card}
          last={
            index + 1 === cards.length ||
            errors.length + Number(!result) === lives
          }
          next={proceed}
        />
      )}
    </div>
  );
}

import { useReaction } from "./reaction";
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
      <div className="gameHud">
        <strong>
          Lượt {index + 1} / {cards.length}
        </strong>
        <span>{100 * (index - errors.length + (result ? 1 : 0))} điểm</span>
      </div>
      <div key={index}>{children({ card, index, answer, result })}</div>
      {result !== undefined && (
        <>
          <div
            className={"turnResult " + (result ? "won" : "lost")}
            role="status"
          >
            <strong>{result ? "✓ Chính xác!" : "✕ Ôn lại nhé"}</strong>{" "}
            {card.text} · {card.meaning}
          </div>
          <button className="action" onClick={proceed}>
            {index + 1 === cards.length ? "Xem kết quả" : "Tiếp tục"}
          </button>
        </>
      )}
    </div>
  );
}

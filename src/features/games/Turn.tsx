import { useEffect, type ReactNode } from "react";
import { Flame } from "lucide-react";
import type { Card } from "./game";
import { bad, good } from "./fx/fx";
type Mark = boolean | undefined;
export function Dots({ marks, current }: { marks: Mark[]; current?: number }) {
  return (
    <div className="dots" aria-hidden="true">
      {marks.map((mark, i) => (
        <i
          key={i}
          className={
            mark === undefined
              ? i === current
                ? "now"
                : ""
              : mark
                ? "ok"
                : "no"
          }
        />
      ))}
    </div>
  );
}
export function streak(marks: Mark[]) {
  const played = marks.filter((m) => m !== undefined);
  return played.length - 1 - played.lastIndexOf(false);
}
export function Hud({
  label = "Lượt",
  cards,
  index,
  missed,
  result,
  children,
}: {
  label?: string;
  cards: Card[];
  index: number;
  missed: Card[];
  result: Mark;
  children?: ReactNode;
}) {
  const marks = cards.map((c, i) =>
    i < index ? !missed.includes(c) : i === index ? result : undefined,
  );
  const combo = streak(marks);
  return (
    <>
      <div className="gameHud">
        <strong>
          {label} {index + 1} / {cards.length}
        </strong>
        <span>{100 * (index - missed.length + Number(!!result))} điểm</span>
        {combo > 1 && (
          <b key={combo} className="combo">
            <Flame aria-hidden="true" />
            Combo {combo}
          </b>
        )}
        {children}
      </div>
      <Dots current={index} marks={marks} />
    </>
  );
}
export function TurnEnd({
  won,
  title = won ? "Chính xác!" : "Ôn lại nhé",
  card,
  note,
  last,
  next,
}: {
  won: boolean;
  title?: string;
  card: Card;
  note?: string;
  last: boolean;
  next: () => void;
}) {
  useEffect(() => {
    if (won) good();
    else bad();
  }, [won]);
  return (
    <div className="turnEnd">
      <div className={"turnResult " + (won ? "won" : "lost")} role="status">
        <strong>
          {won ? "✓" : "✕"} {title}
        </strong>
        <span lang="en">{card.text}</span> · {card.meaning}
        {note && <small>{note}</small>}
      </div>
      <button className="action" autoFocus onClick={next}>
        {last ? "Xem kết quả" : "Tiếp tục"}
      </button>
    </div>
  );
}
export function useKey(press: (key: string, e: KeyboardEvent) => void) {
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (!e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) press(e.key, e);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
}

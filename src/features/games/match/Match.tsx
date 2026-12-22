import { good, slip } from "../fx/fx";
import { useEffect, useState, type ReactNode } from "react";
import { shuffle, type Card } from "../game";
import { Dots } from "../Turn";
import { useReaction } from "../reaction";
export type Side = { card: Card; show: ReactNode; lang?: "en" };
/** Pair every tile on the left with one on the right; tap either side first. */
export default function Match({
  left,
  right,
  look = "",
  tip,
  joke,
  finish,
}: {
  left: Side[];
  right: Side[];
  look?: string;
  tip: string;
  joke?: (left: Card, right: Card) => string;
  finish: (missed: Card[]) => void;
}) {
  const [sides] = useState(() => [left, shuffle(right)]);
  const [open, pick] = useState<(Card | undefined)[]>([]);
  const [solved, solve] = useState<Card[]>([]);
  const [missed, miss] = useState<Card[]>([]);
  const [note, tell] = useState("");
  const [a, b] = open;
  const clash = !!a && !!b;
  const done = solved.length === left.length;
  useReaction(done ? "happy" : clash ? "surprised" : "neutral");
  useEffect(() => {
    if (!clash) return;
    const id = setTimeout(() => pick([]), 1100);
    return () => clearTimeout(id);
  }, [clash]);
  function choose(side: number, card: Card) {
    const next = side
      ? [clash ? undefined : a, card]
      : [card, clash ? undefined : b];
    const [l, r] = next;
    if (l && r && l.id === r.id) {
      good(document.activeElement);
      solve([...solved, l]);
      tell(l.text + " · " + l.meaning);
      return pick([]);
    }
    if (l && r) {
      slip();
      if (!missed.includes(l)) miss([...missed, l]);
      tell(joke ? joke(l, r) : "Chưa khớp, thử cặp khác nhé.");
    }
    pick(next);
  }
  return (
    <>
      <div className="gameHud">
        <strong>
          {solved.length} / {left.length} cặp
        </strong>
        <span>{(left.length - missed.length) * 100} điểm</span>
      </div>
      <Dots
        marks={left.map((_, i) =>
          i < solved.length ? !missed.includes(solved[i]) : undefined,
        )}
      />
      <div className={"match " + look}>
        {sides.map((tiles, side) => (
          <div key={side}>
            {tiles.map(({ card, show, lang }) => {
              const found = solved.includes(card);
              const chosen = open[side]?.id === card.id;
              return (
                <button
                  key={card.id}
                  lang={lang}
                  disabled={found}
                  aria-pressed={chosen}
                  className={
                    found
                      ? "solved"
                      : chosen
                        ? clash
                          ? "clash"
                          : "chosen"
                        : ""
                  }
                  onClick={() => choose(side, card)}
                >
                  {show}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="message" role="status">
        {note || tip}
      </p>
      {done && (
        <button className="action" autoFocus onClick={() => finish(missed)}>
          Xem kết quả
        </button>
      )}
    </>
  );
}

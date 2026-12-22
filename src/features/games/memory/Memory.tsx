import { good } from "../fx/fx";
import { play } from "../fx/sound";
import { useReaction } from "../reaction";
import { Dots } from "../Turn";
import { useEffect, useState } from "react";
import { Check, HelpCircle } from "lucide-react";
import { pairs, type RoundProps } from "../game";
export default function Memory({ cards, finish }: RoundProps) {
  const [tiles] = useState(() =>
    pairs(cards, matchMedia("(min-width: 961px)").matches ? 4 : 2),
  );
  const [open, setOpen] = useState<number[]>([]);
  const [solved, setSolved] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [first, second] = open;
  const match = open.length === 2 && tiles[first].id === tiles[second].id;
  useEffect(() => {
    if (open.length !== 2) return;
    const id = setTimeout(
      () => {
        if (match) setSolved((prev) => [...prev, tiles[first].id]);
        setOpen([]);
      },
      match ? 550 : 1300,
    );
    return () => clearTimeout(id);
  }, [open, first, tiles, match]);
  function flip(i: number) {
    if (open.length >= 2 || open.includes(i) || solved.includes(tiles[i].id))
      return;
    setOpen([...open, i]);
    play("flip");
    if (open.length === 1) {
      setMoves(moves + 1);
      if (tiles[first].id !== tiles[i].id) {
        setMissed((prev) => [...new Set([...prev, tiles[first].id])]);
        play("slip");
      } else good(document.activeElement);
    }
  }
  const done = solved.length === cards.length;
  useReaction(
    done || match ? "happy" : open.length === 2 ? "surprised" : "neutral",
  );

  return (
    <>
      <div className="gameHud">
        <strong>
          {solved.length} / {cards.length} cặp
        </strong>
        <span>{moves} lượt lật</span>
      </div>
      <Dots marks={cards.map((_, i) => i < solved.length || undefined)} />
      <div className="pairBoard">
        {tiles.map((t, i) => {
          const found = solved.includes(t.id),
            visible = found || open.includes(i);
          return (
            <button
              key={i}
              className={
                found
                  ? "solved"
                  : visible
                    ? open.length === 2 && !match
                      ? "revealed mismatch"
                      : "revealed"
                    : ""
              }
              disabled={visible || open.length === 2}
              onClick={() => flip(i)}
              aria-label={visible ? t.label : "Lật thẻ " + (i + 1)}
            >
              {visible ? (
                <span lang={t.lang}>{t.label}</span>
              ) : (
                <>
                  <HelpCircle size={28} />
                  <small>{i + 1}</small>
                </>
              )}
              {found && <Check size={15} />}
            </button>
          );
        })}
      </div>
      <p className="message" role="status">
        {done
          ? "Đã ghép đủ 4 cặp!"
          : open.length === 2
            ? match
              ? "Đúng cặp!"
              : "Hai thẻ khác nghĩa. Thử lại nhé."
            : "Ghép một từ tiếng Anh với nghĩa tiếng Việt."}
      </p>
      {done && (
        <button
          className="action"
          autoFocus
          onClick={() =>
            finish(
              cards.filter((c) => missed.includes(c.id)),
              moves,
            )
          }
        >
          Xem kết quả
        </button>
      )}
    </>
  );
}

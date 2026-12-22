import { bad, good, slip as nudge } from "../fx/fx";
import { useState } from "react";
import { LetterSlotsInput } from "../../../lib/LetterSlotsInput";
import { projectRevealed } from "../../../lib/letter-slots-edit";
import { foreign, shuffle, type Card, type RoundProps } from "../game";
import { useReaction } from "../reaction";
import { Dots } from "../Turn";
import { cells, layout } from "./layout";
/** As many words as possible, up to the size, that cross each other. */
export function crossing(pool: Card[], size: number): Card[] {
  let best: Card[] = [];
  for (let i = 0; i < 80 && best.length < size; i++) {
    const mixed = shuffle(pool);
    const placed = layout(mixed.map((c) => c.text.toLowerCase())).slice(
      0,
      size,
    );
    if (placed.length > best.length)
      best = placed.map((p) =>
        mixed.find((c) => c.text.toLowerCase() === p.text)!,
      );
  }
  return best;
}
export default function Crossword({ cards, finish }: RoundProps) {
  const [placed] = useState(() =>
    layout(cards.map((c) => c.text.toLowerCase())),
  );
  const [values, type] = useState<Record<string, string>>({});
  const [results, mark] = useState<Record<string, boolean | undefined>>({});
  const [slips, slip] = useState<string[]>([]);
  const [current, go] = useState(0);
  const done = cards.every((c) => results[c.id] !== undefined);
  const right = cards.filter((c) => results[c.id]).length;
  useReaction(done && right === cards.length ? "happy" : "neutral");
  const solved = new Set(
    placed.flatMap((p, i) =>
      results[cards[i].id] === undefined
        ? []
        : cells(p).map((c) => c.x + "," + c.y),
    ),
  );
  // Letters shared with a finished word are already on the board.
  const known = (i: number) =>
    cells(placed[i]).flatMap((c, k) =>
      solved.has(c.x + "," + c.y) ? [k] : [],
    );
  const typed = (i: number) =>
    projectRevealed(values[cards[i].id] ?? "", cards[i].text, known(i));
  const width =
    Math.max(...placed.flatMap((p) => cells(p).map((c) => c.x))) + 1;
  const height =
    Math.max(...placed.flatMap((p) => cells(p).map((c) => c.y))) + 1;
  const board = new Map<string, { words: number[]; text: string }>();
  placed.forEach((p, i) =>
    cells(p).forEach((c, k) => {
      const key = c.x + "," + c.y;
      const old = board.get(key);
      const text = typed(i)[k]?.trim() ?? "";
      board.set(key, {
        words: [...(old?.words ?? []), i],
        text: old?.text || text,
      });
    }),
  );
  const card = cards[current];
  const open = results[card.id] === undefined;
  function settle(ok: boolean) {
    const next = { ...results, [card.id]: ok };
    mark(next);
    if (ok) good(document.querySelector(".crossword .chosen"));
    else bad();
    const at = cards.findIndex((c) => next[c.id] === undefined);
    if (at >= 0) go(at);
  }
  return (
    <div className="cloze">
      <div className="gameHud">
        <strong>
          {right} / {cards.length} từ
        </strong>
        <span>{right * 100} điểm</span>
      </div>
      <Dots marks={cards.map((c) => results[c.id])} current={current} />
      <div
        className="crossword"
        style={{
          gridTemplateColumns: `repeat(${width}, 1fr)`,
          aspectRatio: width + "/" + height,
          maxWidth: width * 48,
        }}
      >
        {[...board].map(([key, { words, text }]) => {
          const [x, y] = key.split(",").map(Number);
          const first = words.find(
            (i) => placed[i].x === x && placed[i].y === y,
          );
          return (
            <button
              key={key}
              lang="en"
              aria-label={"Ô của từ số " + words.map((i) => i + 1).join(" và ")}
              className={
                solved.has(key)
                  ? "right"
                  : words.includes(current)
                    ? "chosen"
                    : ""
              }
              style={{ gridColumn: x + 1, gridRow: y + 1 }}
              onClick={() =>
                go(words[(words.indexOf(current) + 1) % words.length])
              }
            >
              {first !== undefined && <small>{first + 1}</small>}
              {text}
            </button>
          );
        })}
      </div>
      {done ? (
        <button
          className="action"
          autoFocus
          onClick={() => finish(cards.filter((c) => !results[c.id]))}
        >
          Xem kết quả
        </button>
      ) : (
        <form
          key={card.id}
          onSubmit={(e) => {
            e.preventDefault();
            if (!open) return;
            if (typed(current).toLowerCase() === card.text.toLowerCase())
              settle(true);
            else if (slips.includes(card.id)) settle(false);
            else {
              slip([...slips, card.id]);
              nudge();
            }
          }}
        >
          <label htmlFor="cross">
            {current + 1}. {card.meaning}
            {card.cue && (
              <span lang="en">
                {card.cue.before}____{card.cue.after}
              </span>
            )}
          </label>
          {open ? (
            <>
              <LetterSlotsInput
                id="cross"
                answer={card.text}
                revealed={known(current)}
                graded={slips.includes(card.id)}
                value={values[card.id] ?? ""}
                onChange={(v) => type({ ...values, [card.id]: v })}
              />
              <button
                className="action"
                disabled={typed(current).trim().length < card.text.length}
              >
                Điền vào ô chữ
              </button>
            </>
          ) : (
            <strong className="solution" lang="en">
              {card.text}
            </strong>
          )}
          <div className="helpers">
            <button
              type="button"
              onClick={() => go((current + 1) % cards.length)}
            >
              Từ khác
            </button>
            <button
              type="button"
              disabled={!open}
              onClick={() => settle(false)}
            >
              Xem đáp án
            </button>
          </div>
          <p className="message" role="status">
            {foreign(values[card.id] ?? "")
              ? "Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ từ tiếng Anh nhé."
              : slips.includes(card.id)
                ? "Chưa đúng. Chữ viền xanh đã đúng chỗ, còn một lần thử."
                : "Chạm một ô để chọn từ. Chữ giao nhau sẽ hiện sẵn."}
          </p>
        </form>
      )}
    </div>
  );
}

import { burst } from "../fx/sparks";
import { bad, good, slip as nudge } from "../fx/fx";
import { play } from "../fx/sound";
import { useState } from "react";
import { Check, X } from "lucide-react";
import { LetterSlotsInput } from "../../../lib/LetterSlotsInput";
import { projectRevealed } from "../../../lib/letter-slots-edit";
import { foreign, type Card, type RoundProps } from "../game";
import { Dots } from "../Turn";
import { useReaction } from "../reaction";
export default function Safe({ cards, finish }: RoundProps) {
  const [values, type] = useState<Record<string, string>>({});
  const [locks, turn] = useState<Record<string, boolean | undefined>>({});
  const [slips, slip] = useState<string[]>([]);
  const typed = (c: Card) => projectRevealed(values[c.id] ?? "", c.text, [0]);
  const done = cards.every((c) => locks[c.id] !== undefined);
  function settle(id: string, right: boolean, at?: Element) {
    const next = { ...locks, [id]: right };
    turn(next);
    play("knock");
    if (right) good(at);
    else bad();
    if (cards.every((c) => next[c.id])) {
      play("door");
      burst(document.querySelector(".safe > img"), 40, ["#ffda50", "#fffaf0"]);
    }
  }
  const won = cards.every((c) => locks[c.id]);
  useReaction(done ? (won ? "happy" : "annoyed") : "neutral");
  const wrong = cards.filter((c) => slips.includes(c.id) && !locks[c.id]);
  return (
    <div className="cloze">
      <div className="gameHud">
        <strong>
          {cards.filter((c) => locks[c.id]).length} / {cards.length} khóa
        </strong>
        <span>Mỗi khóa thử 2 lần</span>
      </div>
      <Dots marks={cards.map((c) => locks[c.id])} />
      <div className="safe">
        <img
          src={"/games/safe-" + (done && won ? "open" : "closed") + ".webp"}
          alt={done && won ? "Két đã mở" : "Két đang khóa"}
        />
        <div>
          {cards.map((c, i) => {
            const lock = locks[c.id];
            return (
              <form
                key={c.id}
                className={lock === undefined ? "" : lock ? "open" : "stuck"}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (typed(c).toLowerCase() === c.text.toLowerCase())
                    settle(c.id, true, e.currentTarget);
                  else if (slips.includes(c.id)) settle(c.id, false);
                  else {
                    slip([...slips, c.id]);
                    nudge();
                  }
                }}
              >
                <label htmlFor={"lock" + i}>{c.meaning}</label>
                {lock === undefined ? (
                  <>
                    <LetterSlotsInput
                      id={"lock" + i}
                      answer={c.text}
                      revealed={[0]}
                      graded={slips.includes(c.id)}
                      value={values[c.id] ?? ""}
                      onChange={(v) => type({ ...values, [c.id]: v })}
                    />
                    <button disabled={typed(c).trim().length < c.text.length}>
                      Vặn khóa
                    </button>
                  </>
                ) : (
                  <strong lang="en">
                    {lock ? <Check /> : <X />}
                    {c.text}
                  </strong>
                )}
              </form>
            );
          })}
        </div>
      </div>
      {done ? (
        <div className="turnEnd">
          <div role="status" className={"turnResult " + (won ? "won" : "lost")}>
            <strong>
              {won ? "✓ Két mở rồi!" : "✕ Két vẫn khóa. Xem lại từ nhé."}
            </strong>
          </div>
          <button
            autoFocus
            className="action"
            onClick={() => finish(cards.filter((c) => !locks[c.id]))}
          >
            Xem kết quả
          </button>
        </div>
      ) : (
        <p className="message" role="status">
          {Object.values(values).some(foreign)
            ? "Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ từ tiếng Anh nhé."
            : wrong.length
              ? "Sai mã. Chữ viền xanh đã đúng chỗ, khóa này còn một lần."
              : "Có sẵn chữ cái đầu. Gõ đúng cả ba từ để mở két."}
        </p>
      )}
    </div>
  );
}

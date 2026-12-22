import { good, slip as nudge } from "../fx/fx";
import { useState } from "react";
import { Heart } from "lucide-react";
import { names } from "../../episode/content";
import { strange, type Shift as Change } from "../bank/shifts";
import type { RoundProps } from "../game";
import { useReaction } from "../reaction";
import { Dots, TurnEnd } from "../Turn";
type Speaker = keyof typeof names;
export default function Shift({ cards, finish }: RoundProps) {
  const scene = strange.find((s) => s.id === (cards[0] as Change).scene)!;
  const [found, find] = useState<string[]>([]);
  const [slips, slip] = useState<string[]>([]);
  const lives = 3 - slips.length;
  const won = found.length === cards.length;
  const over = won || !lives;
  useReaction(over ? (won ? "happy" : "surprised") : "neutral");
  return (
    <div className="challenge">
      <div className="gameHud">
        <strong>
          {found.length} / {cards.length} chỗ lệch
        </strong>
        <span className="hearts" aria-label={"Còn " + lives + " mạng"}>
          {[0, 1, 2].map((i) => (
            <Heart
              key={i}
              size={22}
              aria-hidden="true"
              color="#ff5d78"
              fill={i < lives ? "#ff5d78" : "none"}
            />
          ))}
        </span>
      </div>
      <Dots
        marks={cards.map((c) =>
          found.includes(c.id) ? true : over ? false : undefined,
        )}
      />
      <div className="warped" lang="en">
        {scene.lines.map(({ speaker, parts }, i) => (
          <div key={i}>
            <b>{names[speaker as Speaker]}</b>
            <p>
              {parts.map(({ word, shift }, k) => {
                const id = i + "." + k;
                const hit = shift && found.includes(shift);
                return (
                  <button
                    key={id}
                    disabled={over || !!hit || slips.includes(id)}
                    className={
                      hit
                        ? "right"
                        : shift && over
                          ? "late"
                          : slips.includes(id)
                            ? "wrong"
                            : ""
                    }
                    onClick={(e) => {
                      if (shift) {
                        find([...found, shift]);
                        good(e.currentTarget);
                      } else {
                        slip([...slips, id]);
                        nudge();
                      }
                    }}
                  >
                    {word}
                    {shift && (hit || over) && (
                      <small>
                        gốc: {cards.find((c) => c.id === shift)?.text}
                      </small>
                    )}
                  </button>
                );
              })}
            </p>
          </div>
        ))}
      </div>
      {over ? (
        <TurnEnd
          won={won}
          title={won ? "Vũ trụ đã về đúng chỗ!" : "Vũ trụ vẫn lệch"}
          card={{
            id: "",
            text: cards.map((c) => c.text).join(", "),
            meaning: "các từ trong bản gốc",
          }}
          last
          next={() => finish(cards.filter((c) => !found.includes(c.id)))}
        />
      ) : (
        <p className="message" role="status">
          {slips.length
            ? "Từ đó vẫn như cũ. Nhớ lại đoạn thoại trong tập xem."
            : "Đoạn thoại này có 3 từ khác với tập bạn đã xem. Chạm vào chúng."}
        </p>
      )}
    </div>
  );
}

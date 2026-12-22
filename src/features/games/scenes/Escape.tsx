import { play } from "../fx/sound";
import { useState } from "react";
import { riddle, type Riddle } from "../bank/riddles";
import { shuffle, type RoundProps } from "../game";
import { Choices, TypeWord } from "../kit";
import { useReaction } from "../reaction";
import { Dots, TurnEnd } from "../Turn";
const places = {
  desk: "Bàn",
  picture: "Tranh",
  shelf: "Kệ sách",
  door: "Cửa",
};
function Lock({
  card,
  last,
  solve,
}: {
  card: Riddle;
  last: boolean;
  solve: (right: boolean) => void;
}) {
  const [result, answer] = useState<boolean>();
  const [question, word] = riddle(card);
  const [options] = useState(() => card.options && shuffle(card.options));
  useReaction(result === undefined ? "neutral" : result ? "happy" : "annoyed");
  return (
    <div className="cloze">
      <p className="asked" lang="en">
        {question}
      </p>
      {options ? (
        <Choices
          lang="en"
          options={options}
          right={word}
          answer={answer}
          result={result}
        />
      ) : (
        <TypeWord word={word} answer={answer} result={result} />
      )}
      {result !== undefined && (
        <TurnEnd
          won={result}
          title={
            last && result
              ? "Cửa mở rồi!"
              : last
                ? "Phúc phải đạp cửa mới ra được"
                : undefined
          }
          card={{ ...card, text: word }}
          last={last}
          next={() => solve(result)}
        />
      )}
    </div>
  );
}
export default function Escape({ cards, finish }: RoundProps) {
  const riddles = cards as Riddle[];
  const [solved, mark] = useState<Record<string, boolean>>({});
  const [open, look] = useState<Riddle>();
  const inside = riddles.filter((r) => r.place !== "door");
  const ready = inside.every((r) => r.id in solved);
  function solve(right: boolean) {
    const next = { ...solved, [open!.id]: right };
    play("door");
    if (open!.place === "door") return finish(cards.filter((c) => !next[c.id]));
    mark(next);
    look(undefined);
  }
  return (
    <div className="challenge">
      <div className="gameHud">
        <strong>
          {Object.keys(solved).length} / {cards.length} câu đố
        </strong>
        <span>{open ? places[open.place] : "Căn phòng khóa"}</span>
      </div>
      <Dots marks={riddles.map((r) => solved[r.id])} />
      <div className="escape">
        <img src="/games/escape-bg.webp" width="960" height="640" alt="" />
        {inside.map((r, i) => (
          <i
            key={r.id}
            className={r.id in solved ? "lit" : ""}
            style={{ left: 44.8 + i * 5.2 + "%" }}
          />
        ))}
        {riddles.map((r) => (
          <button
            key={r.id}
            className={
              "at-" +
              r.place +
              (r === open ? " chosen" : r.id in solved ? " done" : "")
            }
            disabled={
              !!open || r.id in solved || (r.place === "door" && !ready)
            }
            onClick={() => look(r)}
          >
            <span>{places[r.place]}</span>
          </button>
        ))}
      </div>
      {open ? (
        <Lock
          key={open.id}
          card={open}
          last={open.place === "door"}
          solve={solve}
        />
      ) : (
        <p className="message" role="status">
          {ready
            ? "Ba đèn đã xanh. Chạm vào cửa để giải câu cuối."
            : "Chạm vào bàn, bức tranh hoặc kệ sách. Giải xong cả ba thì tới cửa."}
        </p>
      )}
    </div>
  );
}

import { useState } from "react";
import Challenge from "../Challenge";
import { suspects, type Case } from "../bank/suspects";
import type { RoundProps } from "../game";
import { useKey } from "../Turn";
function Crime({
  card,
  answer,
  result,
}: {
  card: Case;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [picked, pick] = useState<number>();
  const over = result !== undefined;
  function accuse(i: number) {
    if (over || !suspects[i]) return;
    pick(i);
    answer(i === card.thief);
  }
  useKey((key) => /^[1-4]$/.test(key) && accuse(Number(key) - 1));
  return (
    <>
      <div className="notebook">
        <h2 lang="en">{card.text}</h2>
        <ol>
          {card.clues.map((clue) => (
            <li key={clue.text}>
              <span lang="en">{clue.text}</span>
              {over && <small>{clue.meaning}</small>}
            </li>
          ))}
        </ol>
      </div>
      <div className="parade">
        {suspects.map((s, i) => (
          <button
            key={s.name}
            disabled={over}
            aria-label={s.name + ": " + s.hint}
            className={
              over
                ? i === card.thief
                  ? "right"
                  : i === picked
                    ? "wrong"
                    : ""
                : ""
            }
            onClick={() => accuse(i)}
          >
            <img src={"/games/suspect-" + (i + 1) + ".webp"} alt="" />
            <span lang="en">{s.name}</span>
          </button>
        ))}
      </div>
      {!over && (
        <p className="message">
          Đọc hết manh mối, loại dần từng người rồi chọn thủ phạm.
        </p>
      )}
    </>
  );
}
export default function Detective(props: RoundProps) {
  return (
    <Challenge {...props}>
      {({ card, answer, result }) => (
        <Crime card={card as Case} answer={answer} result={result} />
      )}
    </Challenge>
  );
}

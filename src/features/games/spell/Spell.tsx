import { slip } from "../fx/fx";
import { useReaction } from "../reaction";
import { Hud, TurnEnd } from "../Turn";
import { useEffect, useState } from "react";
import { Delete, Lightbulb, Volume2 } from "lucide-react";
import { hint, scramble, speak, type Card, type RoundProps } from "../game";
function Puzzle({
  cards,
  index,
  missed,
  complete,
}: {
  cards: Card[];
  index: number;
  missed: Card[];
  complete: (assisted: boolean) => void;
}) {
  const card = cards[index];
  const answer = card.text.toLowerCase();
  const [letters] = useState(() => scramble(answer));
  const [picked, set] = useState<number[]>([]);
  const [assisted, assist] = useState(false);
  const [wrong, flag] = useState(false);
  const text = picked.map((i) => letters[i]).join("");
  const solved = answer === text;
  useReaction(solved ? "happy" : wrong ? "surprised" : "neutral");

  function select(next: number[]) {
    if (solved) return;
    set(next);
    const failed =
      next.length === answer.length &&
      next.map((i) => letters[i]).join("") !== answer;
    flag(failed);
    if (failed) {
      assist(true);
      slip();
    }
  }
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (solved || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "Backspace") {
        e.preventDefault();
        select(picked.slice(0, -1));
        return;
      }
      const i = letters.findIndex(
        (l, i) => l === e.key.toLowerCase() && !picked.includes(i),
      );
      if (i >= 0) select([...picked, i]);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className="spellBoard">
      <Hud
        label="Từ"
        cards={cards}
        index={index}
        missed={missed}
        result={solved ? !assisted : undefined}
      />
      <h2>{card.meaning}</h2>
      <div
        className={"answerTiles " + (solved ? "right" : wrong ? "wrong" : "")}
        aria-label="Từ đang ghép"
      >
        {letters.map((_, i) => (
          <button
            key={i}
            aria-label={"Gỡ chữ thứ " + (i + 1)}
            className={wrong && text[i] === answer[i] ? "fits" : ""}
            disabled={solved || !text[i]}
            onClick={() => select(picked.filter((_, j) => i !== j))}
          >
            {text[i]}
          </button>
        ))}
      </div>
      <div className="letters">
        {letters.map((l, i) => (
          <button
            key={i}
            lang="en"
            disabled={picked.includes(i) || solved}
            onClick={() => select([...picked, i])}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="helpers">
        <button
          disabled={!window.speechSynthesis}
          onClick={() => speak(card.text)}
        >
          <Volume2 />
          Nghe
        </button>
        <button
          disabled={solved}
          onClick={() => {
            assist(true);
            select(hint(answer, letters, picked));
          }}
        >
          <Lightbulb />
          Gợi ý
        </button>
        <button
          disabled={!picked.length || solved}
          onClick={() => select(picked.slice(0, -1))}
        >
          <Delete />
          Gỡ
        </button>
      </div>
      {solved ? (
        <TurnEnd
          won
          card={card}
          note={
            assisted ? "Từ này đã cần trợ giúp nên không tính điểm." : undefined
          }
          last={index + 1 === cards.length}
          next={() => complete(assisted)}
        />
      ) : (
        <p role="status" className="message">
          {wrong
            ? "Chữ xanh đã đúng chỗ. Chạm chữ đỏ để gỡ."
            : "Chạm từng chữ để ghép từ."}
        </p>
      )}
    </div>
  );
}
export default function Spell({ cards, finish }: RoundProps) {
  const [index, next] = useState(0);
  const [errors, remember] = useState<Card[]>([]);
  const card = cards[index];
  return (
    <Puzzle
      key={card.id}
      cards={cards}
      index={index}
      missed={errors}
      complete={(assisted) => {
        const missed = assisted ? [...errors, card] : errors;
        if (index + 1 === cards.length) finish(missed);
        else {
          remember(missed);
          next(index + 1);
        }
      }}
    />
  );
}

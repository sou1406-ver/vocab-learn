import { useReaction } from "../reaction";
import { useEffect, useState } from "react";
import { Delete, Lightbulb, Volume2 } from "lucide-react";
import { hint, scramble, type Card, type RoundProps } from "../game";
function Puzzle({
  card,
  complete,
}: {
  card: Card;
  complete: (assisted: boolean) => void;
}) {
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
    if (failed) assist(true);
  }
  function hear() {
    window.speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(card.text);
    voice.lang = "en-US";
    window.speechSynthesis.speak(voice);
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
      <h2>{card.meaning}</h2>
      <div
        className={"answerTiles " + (solved ? "right" : wrong ? "wrong" : "")}
        aria-label="Từ đang ghép"
      >
        {letters.map((_, i) => (
          <button
            key={i}
            aria-label={"Gỡ chữ thứ " + (i + 1)}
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
        <button disabled={!window.speechSynthesis} onClick={hear}>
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
      <p role="status" className="message">
        {solved
          ? "Đúng rồi! " + card.text + " · " + card.meaning
          : wrong
            ? "Chưa đúng. Chạm chữ muốn gỡ hoặc dùng gợi ý."
            : "Chạm từng chữ để ghép từ."}
      </p>
      {solved && (
        <button className="action" onClick={() => complete(assisted)}>
          Tiếp tục
        </button>
      )}
    </div>
  );
}
export default function Spell({ cards, finish }: RoundProps) {
  const [index, next] = useState(0);
  const [errors, remember] = useState<Card[]>([]);
  const card = cards[index];
  return (
    <>
      <div className="gameHud">
        <strong>
          Từ {index + 1} / {cards.length}
        </strong>
        <span>{index - errors.length} đúng ngay</span>
      </div>
      <Puzzle
        key={card.id}
        card={card}
        complete={(assisted) => {
          const missed = assisted ? [...errors, card] : errors;
          if (index + 1 === cards.length) finish(missed);
          else {
            remember(missed);
            next(index + 1);
          }
        }}
      />
    </>
  );
}

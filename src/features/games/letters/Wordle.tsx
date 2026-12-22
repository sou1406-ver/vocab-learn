import { play } from "../fx/sound";
import { useState } from "react";
import Challenge from "../Challenge";
import { Keyboard } from "../kit";
import type { Card, RoundProps } from "../game";
import { marks, type Mark } from "./marks";
const tries = 6;
const rank = { miss: 0, near: 1, hit: 2 };
function Board({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const word = card.text.toLowerCase();
  const [guesses, guess] = useState<string[]>([]);
  const [typed, type] = useState("");
  const keys: Record<string, Mark | undefined> = {};
  for (const g of guesses)
    marks(g, word).forEach((m, i) => {
      if (rank[m] >= rank[keys[g[i]] ?? "miss"]) keys[g[i]] = m;
    });
  function press(key: string) {
    if (key === "Backspace") return type(typed.slice(0, -1));
    if (key !== "Enter")
      return typed.length < word.length ? type(typed + key) : undefined;
    if (typed.length < word.length) return;
    guess([...guesses, typed]);
    play("flip");
    type("");
    if (typed === word) answer(true);
    else if (guesses.length + 1 === tries) answer(false);
  }
  const clue = guesses.length > 1 || result !== undefined;
  return (
    <>
      <p className="message" role="status">
        {clue
          ? "Gợi ý: " + card.meaning
          : "Đoán từ " + word.length + " chữ. Sau 2 lần sẽ hiện nghĩa."}
      </p>
      <div className="wordle" lang="en">
        {Array.from({ length: tries }, (_, row) => {
          const done = guesses[row];
          const text = done ?? (row === guesses.length ? typed : "");
          const colours = done && marks(done, word);
          return (
            <div key={row}>
              {[...word].map((_, i) => (
                <i
                  key={i}
                  className={colours ? colours[i] + " turned" : ""}
                  style={{ animationDelay: i * 0.09 + "s" }}
                >
                  {text[i]}
                </i>
              ))}
            </div>
          );
        })}
      </div>
      {result === undefined && <Keyboard typing marks={keys} press={press} />}
    </>
  );
}
export default function Wordle(props: RoundProps) {
  return <Challenge {...props}>{(turn) => <Board {...turn} />}</Challenge>;
}

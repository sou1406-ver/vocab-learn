import { useEffect, useState } from "react";
import { play } from "../fx/sound";
import { Veil } from "../arcade/arcade";
import { speak, type RoundProps } from "../game";
import { Keyboard } from "../kit";
import { News, RunHud, useRun } from "../run";
import { stream } from "../words";
import { marks, type Mark } from "./marks";
const tries = 6;
const rank = { miss: 0, near: 1, hit: 2 };
/** One word after another; a word not found costs a heart. */
export default function Wordle({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade, hits } = run;
  const [words] = useState(() => stream(pool));
  // The words grow with every two that were found.
  const long = (n: number) => Math.min(7, 4 + Math.floor(n / 2));
  const draw = (n: number) => words.next((c) => c.text.length === long(n));
  const [card, turn] = useState(() => draw(0));
  const [guesses, guess] = useState<string[]>([]);
  const [typed, type] = useState("");
  const word = card.text;
  const won = guesses.at(-1) === word;
  const done = won || guesses.length === tries;
  const keys: Record<string, Mark | undefined> = {};
  for (const g of guesses)
    marks(g, word).forEach((m, i) => {
      if (rank[m] >= rank[keys[g[i]] ?? "miss"]) keys[g[i]] = m;
    });
  useEffect(() => {
    if (!done || still) return;
    const id = setTimeout(() => {
      turn(draw(hits));
      guess([]);
      play("go");
    }, 1500);
    return () => clearTimeout(id);
  });
  function press(key: string) {
    if (still || done) return;
    if (key === "Backspace") return type(typed.slice(0, -1));
    if (key !== "Enter")
      return typed.length < word.length ? type(typed + key) : undefined;
    if (typed.length < word.length) return;
    guess([...guesses, typed]);
    play("flip");
    type("");
    if (typed === word) {
      const row = document.querySelectorAll(".wordle > div")[guesses.length];
      run.hit(card, row, (tries - guesses.length) * 100);
      speak(word);
    } else if (guesses.length + 1 === tries) {
      words.again(card);
      run.miss(card);
    }
  }
  // A word nobody has shown before can only be found through its meaning.
  const clue =
    guesses.length > 1 || (card.tier === "new" && !run.played.includes(card));
  return (
    <div className="runGame">
      <RunHud run={run} label="Đếm mạng" />
      <div className="rule" key={card.id}>
        {clue ? (
          <>
            Nghĩa là <strong>{card.meaning}</strong>
          </>
        ) : (
          "Từ " + word.length + " chữ. Sau 2 lần đoán sẽ hiện nghĩa."
        )}
      </div>
      <div className="wordle" lang="en">
        {Array.from({ length: tries }, (_, row) => {
          const past = guesses[row];
          const text = past ?? (row === guesses.length ? typed : "");
          const colours = past && marks(past, word);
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
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <Keyboard typing disabled={still || done} marks={keys} press={press} />
      <News
        run={run}
        hint="Xanh là đúng chỗ, vàng là có chữ đó nhưng ở chỗ khác. Đoán càng ít lần càng nhiều điểm."
      />
    </div>
  );
}

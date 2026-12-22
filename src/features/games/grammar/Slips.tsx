import { useEffect, useRef, useState } from "react";
import { Veil } from "../arcade/arcade";
import type { RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { pile, type Proof } from "./proof";
type Line = Proof & {
  key: number;
  seconds: number;
  done?: "mended" | "botched";
};
/** Lines roll by like a printer's page; some of them have a wrong word. */
export default function Slips({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade, hits } = run;
  const { slow } = arcade.clock;
  const [next] = useState(() => pile(pool, pool[0].id.split(":")[0]));
  const [page, roll] = useState<Line[]>([]);
  const made = useRef(0);
  const seconds = Math.max(8.5, 19 - hits * 0.35);
  useEffect(() => {
    if (still || (slow && page.some((l) => !l.done))) return;
    const id = setTimeout(
      () => {
        const line = { ...next(), key: ++made.current, seconds };
        roll(slow ? [line] : [...page, line]);
      },
      slow ? (page.length ? 1300 : 100) : page.length ? seconds * 235 : 100,
    );
    return () => clearTimeout(id);
  }, [page, still, slow, next, seconds]);
  const fix = (l: Line) => ({
    text: "“" + l.words[l.at!] + "” → “" + l.right + "”. " + l.card.meaning,
  });
  function mark(line: Line, i: number, at: Element) {
    if (still || line.done) return;
    const right = i === line.at;
    if (right) run.hit(line.card, at);
    else
      run.miss(
        line.card,
        line.at === undefined ? { text: "Câu này không có lỗi." } : fix(line),
      );
    roll(
      page.map((l) =>
        l === line ? { ...l, done: right ? "mended" : "botched" } : l,
      ),
    );
  }
  function leave(line: Line) {
    if (!line.done && line.at !== undefined && !still)
      run.miss(line.card, fix(line));
    roll(page.filter((l) => l !== line));
  }
  return (
    <div className="runGame">
      <RunHud run={run} label="Giấy chạy" />
      <div className={"press" + (slow ? " landed" : "")} data-paused={still}>
        {page.map((line) => (
          <p
            key={line.key}
            lang="en"
            className={line.done ?? ""}
            style={{
              animationDuration: line.seconds + "s",
              // The first line is there at once.
              animationDelay: line.key === 1 ? "-5s" : undefined,
            }}
            onAnimationEnd={(e) => {
              if (e.target === e.currentTarget) leave(line);
            }}
          >
            {line.told && <small lang="vi">Lời thoại trong tập</small>}
            {line.words.map((word, i) => (
              <button
                key={i}
                disabled={still || !!line.done}
                onClick={(e) => mark(line, i, e.currentTarget)}
              >
                {line.done && i === line.at ? (
                  <>
                    <s>{word}</s> {line.right}
                  </>
                ) : (
                  word
                )}
              </button>
            ))}
          </p>
        ))}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      {slow && page.some((l) => !l.done) && (
        <button
          className="peek"
          disabled={still}
          onClick={() => {
            const [line] = page;
            if (line.at === undefined) run.hit(line.card);
            else run.miss(line.card, fix(line));
            roll([
              { ...line, done: line.at === undefined ? "mended" : "botched" },
            ]);
          }}
        >
          Câu này không có lỗi
        </button>
      )}
      <News
        run={run}
        hint="Chạm vào từ dùng sai trước khi câu trôi mất. Câu không có lỗi thì để nó đi."
      />
    </div>
  );
}

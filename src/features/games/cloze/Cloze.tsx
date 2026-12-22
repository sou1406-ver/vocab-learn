import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { Veil } from "../arcade/arcade";
import type { Frame } from "../bank/frames";
import { play } from "../fx/sound";
import { shake } from "../fx/sparks";
import { shuffle, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { TypeBox } from "../Type";
import { book, fuel, spot } from "./page";
/** This many holes at once and the page is lost. */
const most = 6;
/** A page you have just read burns away word by word; write it back. */
export default function Cloze({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade } = run;
  const { slow } = arcade.clock;
  const [turnPage] = useState(() =>
    book(
      pool.filter((c) => c.id.startsWith("script:")),
      pool
        .filter((c) => c.sentence)
        .map(({ id, sentence }) => ({
          id: "line:" + id,
          text: sentence!.en,
          meaning: sentence!.vi,
        })),
      pool.filter((c) => c.id.startsWith("frame:")) as Frame[],
    ),
  );
  const [page, open] = useState(turnPage);
  const [number, count] = useState(1);
  /** Holes from the oldest to the newest. */
  const [holes, burn] = useState<number[]>([]);
  const [mended, mend] = useState(0);
  const [lost, lose] = useState(false);
  const goal = 7 + Math.min(5, number);
  const done = mended >= goal;
  const token = (s: number) => page.lines[Math.floor(s / 100)].tokens[s % 100];
  const reading = !mended && !holes.length;
  useEffect(() => {
    if (still || done || lost) return;
    if (slow && holes.length > 2) return;
    const id = setTimeout(
      () => {
        const left = shuffle(fuel(page, holes));
        // Two holes for the same word would close as one, so take another.
        const next = left.find(
          (s) => !holes.some((h) => token(h).word === token(s).word),
        );
        if (next === undefined) return;
        play("slip");
        const all = [...holes, next];
        burn(all);
        if (all.length < most) return;
        const { card } = page.lines[Math.floor(all[0] / 100)];
        play("boom");
        shake(document.querySelector(".page"), 12);
        run.miss(card, { text: "Trang cháy mất: " + card.text });
        lose(true);
      },
      reading ? 5000 : Math.max(1500, 4000 - number * 260),
    );
    return () => clearTimeout(id);
  }, [holes, still, done, lost, page]);
  useEffect(() => {
    if ((!done && !lost) || still) return;
    const id = setTimeout(
      () => {
        play("go");
        open(turnPage());
        count(number + 1);
        burn([]);
        mend(0);
        lose(false);
      },
      lost ? 2600 : 1200,
    );
    return () => clearTimeout(id);
  }, [done, lost, still, number, turnPage]);
  function take(text: string) {
    if (still || lost || done) return false;
    const hole = holes.find((s) => token(s).fits!.includes(text));
    if (hole === undefined) return false;
    const { card } = page.lines[Math.floor(hole / 100)];
    run.hit(card, document.querySelector(`[data-hole="${hole}"]`), 80);
    run.tell(
      text === token(hole).word.toLowerCase()
        ? text
        : text + " cũng hợp (trong trang là " + token(hole).word + ")",
    );
    burn(holes.filter((s) => s !== hole));
    mend(mended + 1);
    if (mended + 1 === goal) run.bonus(500);
    return true;
  }
  return (
    <div className="runGame">
      <RunHud run={run} label="Lửa cháy" />
      <div className="rule" key={number}>
        Trang {number}{" "}
        <strong>
          {reading
            ? "Đọc và nhớ"
            : done
              ? "Giữ được rồi!"
              : "Cứu thêm " + (goal - mended) + " từ"}
        </strong>
        <span
          className="burning"
          role="img"
          aria-label={holes.length + " trên " + most + " chỗ cháy"}
        >
          {Array.from({ length: most }, (_, i) => (
            <Flame key={i} className={i < holes.length ? "on" : ""} />
          ))}
        </span>
      </div>
      <div className={"page" + (lost ? " ash" : "")}>
        {page.lines.map(({ card, tokens }, i) => (
          <p key={card.id + i}>
            <span lang="en">
              {tokens.map(({ word, tail }, k) => {
                const at = holes.indexOf(spot(i, k));
                // An old hole gives its first letter away.
                const old = at >= 0 && holes.length - at > 3;
                return at >= 0 && !lost ? (
                  <span key={k}>
                    <mark
                      data-hole={spot(i, k)}
                      style={{ minWidth: word.length * 0.62 + "em" }}
                    >
                      {old || slow ? word[0] + "…" : ""}
                    </mark>
                    {tail}{" "}
                  </span>
                ) : (
                  <span key={k} className={at >= 0 ? "told" : ""}>
                    {word + tail}{" "}
                  </span>
                );
              })}
            </span>
            <small>{card.meaning}</small>
          </p>
        ))}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <TypeBox take={take} disabled={still} label="Gõ lại từ vừa cháy…" />
      <News
        run={run}
        hint="Đọc kỹ trang giấy trước khi nó cháy. Gõ lại từ đã mất, để cháy 6 chỗ cùng lúc là mất mạng."
      />
    </div>
  );
}

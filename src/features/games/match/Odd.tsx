import { useEffect, useState } from "react";
import { Lightbulb, Shuffle } from "lucide-react";
import { play } from "../fx/sound";
import { shake } from "../fx/sparks";
import { Veil } from "../arcade/arcade";
import { shuffle, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { board, kins } from "./board";
/** Sixteen words hide four groups; four wrong guesses end it. */
export default function Odd({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 4 });
  const { still, arcade } = run;
  const [all] = useState(() => kins(pool));
  const [now, deal] = useState(() => board(all));
  const [tiles, mix] = useState(now.tiles);
  const [picked, pick] = useState<string[]>([]);
  const [solved, solve] = useState<string[]>([]);
  const [turn, count] = useState(1);
  /** The name of one group may be asked for on every board. */
  const [hint, ask] = useState<string>();
  const done = solved.length === now.four.length;
  const kin = (text: string) =>
    now.four.find((k) => k.words.some((w) => w.text === text))!;
  useEffect(() => {
    if (!done || still) return;
    const id = setTimeout(() => {
      const fresh = board(
        all,
        now.four.map((k) => k.id),
      );
      play("go");
      deal(fresh);
      mix(fresh.tiles);
      solve([]);
      ask(undefined);
      count(turn + 1);
    }, 1600);
    return () => clearTimeout(id);
  });
  function tap(text: string, at: Element) {
    if (still) return;
    if (picked.includes(text)) return pick(picked.filter((t) => t !== text));
    const four = [...picked, text];
    if (four.length < 4) return pick(four);
    // The fourth word is the guess, so there is no extra button.
    const homes = four.map((t) => kin(t).id);
    const most = Math.max(
      ...homes.map((id) => homes.filter((h) => h === id).length),
    );
    pick([]);
    if (most === 4) {
      const { id, words, name } = kin(text);
      words.forEach((w) => run.hit(w, at, 60));
      run.tell(name + ": " + words.map((w) => w.text).join(", "));
      solve([...solved, id]);
      mix(tiles.filter((t) => !words.includes(t)));
      return;
    }
    shake(document.querySelector(".kins"), 8);
    const odd =
      four.find((t) => homes.filter((h) => h === kin(t).id).length < most) ??
      text;
    const card = kin(odd).words.find((w) => w.text === odd)!;
    run.miss(card, {
      text:
        most === 3
          ? "Sai một từ thôi. Ba từ kia cùng nhóm!"
          : "Bốn từ này chưa cùng nhóm.",
    });
  }
  return (
    <div className="runGame">
      <RunHud run={run} label="Đếm mạng" />
      <div className="rule" key={turn}>
        Bàn {turn} <strong>{4 - solved.length} nhóm còn ẩn</strong>
        {hint && !solved.includes(hint) && (
          <> · có nhóm “{now.four.find((k) => k.id === hint)?.name}”</>
        )}
      </div>
      <div className="kins" lang="en">
        {solved.map((id, i) => {
          const k = now.four.find((f) => f.id === id)!;
          return (
            <p key={id} className={"tint" + i}>
              <b lang="vi">{k.name}</b>
              {k.words.map((w) => w.text + " · " + w.meaning).join(", ")}
            </p>
          );
        })}
        {tiles.map((t) => (
          <button
            key={t.text}
            disabled={still}
            aria-pressed={picked.includes(t.text)}
            onClick={(e) => tap(t.text, e.currentTarget)}
          >
            {t.text}
          </button>
        ))}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="helpers">
        <button disabled={still || done} onClick={() => mix(shuffle(tiles))}>
          <Shuffle />
          Xáo lại
        </button>
        <button
          disabled={still || done || !!hint}
          onClick={() => ask(now.four.find((k) => !solved.includes(k.id))?.id)}
        >
          <Lightbulb />
          Hé tên một nhóm
        </button>
      </div>
      <News
        run={run}
        hint="16 từ thuộc 4 nhóm. Chọn đủ 4 từ cùng nhóm, từ thứ tư là chốt."
      />
    </div>
  );
}

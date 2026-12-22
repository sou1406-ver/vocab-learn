import { useEffect, useState } from "react";
import { Delete, Lightbulb, Shuffle } from "lucide-react";
import { Veil } from "../arcade/arcade";
import { slip } from "../fx/fx";
import { play } from "../fx/sound";
import { shuffle, speak, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { stream } from "../words";
import { bowl } from "./find";
/** One bowl of letters, many words; the clock only stops for finds. */
export default function Spell({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: Infinity, seconds: 75 });
  const { still, arcade } = run;
  const [words] = useState(() => stream(pool));
  const [now, fill] = useState(() => bowl(words, pool));
  const [letters, mix] = useState(now.letters);
  const [picked, pick] = useState<number[]>([]);
  const [found, find] = useState<string[]>([]);
  const [helped, help] = useState<Record<string, number>>({});
  const [turn, count] = useState(1);
  const text = picked.map((i) => letters[i]).join("");
  const done = now.wanted.every((c) => found.includes(c.text));
  function next() {
    const fresh = bowl(words, pool);
    play("go");
    fill(fresh);
    mix(fresh.letters);
    pick([]);
    find([]);
    help({});
    count(turn + 1);
  }
  useEffect(() => {
    if (!done || still) return;
    const id = setTimeout(next, 1100);
    return () => clearTimeout(id);
  });
  function add(i: number) {
    if (still || done || picked.includes(i)) return;
    const all = [...picked, i];
    play("tap");
    const word = all.map((k) => letters[k]).join("");
    const card = now.wanted.find(
      (c) => c.text === word && !found.includes(c.text),
    );
    // A longer word may begin like a shorter one, so the letters stay.
    pick(all.length === letters.length ? [] : all);
    if (card) {
      const slot = document.querySelector(`[data-word="${card.text}"]`);
      if (helped[card.text]) {
        run.miss(card, { free: true });
        run.tell(card.text + " · " + card.meaning);
      } else run.hit(card, slot, word.length * 30);
      run.gain(word.length * 1.5);
      speak(word);
      find([...found, word]);
    } else if (now.more.includes(word) && !found.includes(word)) {
      play("coin");
      run.gain(3);
      run.tell("Từ thưởng: " + word + " (+3 giây)");
      find([...found, word]);
    } else if (all.length === letters.length) slip();
  }
  const back = () => pick(picked.slice(0, -1));
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (still || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "Backspace") back();
      else if (e.key === "Enter" || e.key === " ") pick([]);
      else {
        const i = letters.findIndex(
          (l, k) => l === e.key.toLowerCase() && !picked.includes(k),
        );
        if (i < 0) return;
        add(i);
      }
      e.preventDefault();
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className="runGame">
      <RunHud run={run} label="Đếm giờ" />
      <ul className="slots" key={turn}>
        {now.wanted.map((c) => {
          const open = found.includes(c.text) || run.over;
          return (
            <li key={c.id} data-word={c.text} className={open ? "open" : ""}>
              <span lang="en">
                {[...c.text].map((l, i) => (
                  <i key={i}>{open || i < (helped[c.text] ?? 0) ? l : ""}</i>
                ))}
              </span>
              <small>{c.meaning}</small>
            </li>
          );
        })}
      </ul>
      <p className="spelt" lang="en" aria-label="Chữ đang ghép">
        {text || "…"}
      </p>
      <div className="bowl">
        {letters.map((l, i) => (
          <button
            key={i}
            lang="en"
            disabled={still || picked.includes(i)}
            onClick={() => add(i)}
          >
            {l}
          </button>
        ))}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="helpers">
        <button disabled={still || !picked.length} onClick={back}>
          <Delete />
          Xóa
        </button>
        <button
          disabled={still || !picked.length}
          onClick={() => {
            pick([]);
            play("flip");
          }}
        >
          Làm lại
        </button>
        <button
          aria-label="Xáo chữ"
          disabled={still || !!picked.length}
          onClick={() => mix(shuffle(letters))}
        >
          <Shuffle />
        </button>
        <button
          disabled={still || done}
          onClick={() => {
            const card = now.wanted.find((c) => !found.includes(c.text))!;
            const more = Math.min(
              card.text.length,
              (helped[card.text] ?? 0) + 1,
            );
            help({ ...helped, [card.text]: more });
            play("hint");
          }}
        >
          <Lightbulb />
          Gợi ý
        </button>
      </div>
      <News
        run={run}
        hint="Ghép chữ thành các từ có nghĩa ở trên. Mỗi từ tìm ra được thêm giờ."
      />
    </div>
  );
}

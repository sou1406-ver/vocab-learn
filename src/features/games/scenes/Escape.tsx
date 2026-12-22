import { useEffect, useState } from "react";
import { Delete } from "lucide-react";
import { Veil } from "../arcade/arcade";
import { build, numbers, places, type Place } from "../bank/rooms";
import { play } from "../fx/sound";
import { burst, shake } from "../fx/sparks";
import type { RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { TypeBox } from "../Type";
import { useKey } from "../Turn";
const names = { desk: "Bàn", picture: "Tranh", shelf: "Kệ sách", door: "Cửa" };
/** Room after room: clues give digits, the note on the door gives the order. */
export default function Escape({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: Infinity, seconds: 120 });
  const { still, arcade } = run;
  const [level, climb] = useState(0);
  const [room, enter] = useState(() => build(0, pool));
  const [solved, solve] = useState<Place[]>([]);
  const [open, look] = useState<Place | "door">("desk");
  const [tried, rule] = useState<string[]>([]);
  const [code, dial] = useState("");
  const [out, leave] = useState(false);
  const clue = open === "door" ? undefined : room.clues[open];
  const done = open !== "door" && solved.includes(open);
  useEffect(() => {
    if (!out || still) return;
    const id = setTimeout(() => {
      const last = places.map((p) => room.clues[p].card.id);
      enter(build(level + 1, pool, last));
      climb(level + 1);
      solve([]);
      rule([]);
      dial("");
      look("desk");
      leave(false);
      play("go");
    }, 1100);
    return () => clearTimeout(id);
  });
  function wrong(text: string) {
    run.miss(clue!.card, { free: true, text });
    run.gain(-8);
    shake(document.querySelector(".escape"), 6);
  }
  function answer(text: string) {
    if (still || !clue || done || tried.includes(text)) return false;
    if (text.toLowerCase() !== clue.right.toLowerCase()) {
      if (clue.options) {
        rule([...tried, text]);
        wrong("“" + text + "” chưa đúng, mất 8 giây.");
      }
      return false;
    }
    const all = [...solved, open as Place];
    solve(all);
    rule([]);
    play("door");
    run.gain(5);
    run.hit(clue.card, document.querySelector(".at-" + open));
    // On to the next closed thing, the door at last.
    look(places.find((p) => !all.includes(p)) ?? "door");
    return true;
  }
  function press(digit: string) {
    if (still || out || open !== "door") return;
    const now = code + digit;
    play("tap");
    if (now.length < 3) return dial(now);
    dial("");
    if (now !== room.code) {
      run.gain(-8);
      shake(document.querySelector(".keypad"), 8);
      play("crack");
      return run.tell("Mã sai, mất 8 giây. Đọc lại tờ giấy trên cửa.", false);
    }
    play("record");
    burst(document.querySelector(".at-door"), 30);
    run.bonus(500);
    run.gain(25);
    run.tell("Cửa mở! Thứ tự là " + room.noteVi + ".");
    leave(true);
  }
  useKey((key, e) => {
    if ((e.target as Element).closest?.("input")) return;
    if (open === "door") {
      if (/^\d$/.test(key)) press(key);
      if (key === "Backspace") dial(code.slice(0, -1));
    } else if (clue?.options?.[Number(key) - 1])
      answer(clue.options[Number(key) - 1]);
  });
  return (
    <div className="runGame">
      <RunHud run={run} label="Đếm giờ" />
      <div className={"escape" + (out ? " free" : "")}>
        <img src="/games/escape-bg.webp" width="960" height="640" alt="" />
        {[...places, "door" as const].map((p) => (
          <button
            key={p}
            className={
              "at-" +
              p +
              (p === open ? " chosen" : "") +
              (p !== "door" && solved.includes(p) ? " done" : "")
            }
            disabled={still || out}
            onClick={() => {
              rule([]);
              look(p);
            }}
          >
            <span lang={p !== "door" && solved.includes(p) ? "en" : undefined}>
              {p !== "door" && solved.includes(p)
                ? numbers[room.clues[p].digit]
                : names[p]}
            </span>
          </button>
        ))}
        <em>Phòng {level + 1}</em>
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="lock" key={level + open}>
        {clue ? (
          done ? (
            <p>
              Đã mở. Con số ở đây là{" "}
              <strong lang="en">{numbers[clue.digit]}</strong>
            </p>
          ) : (
            <>
              <p lang={clue.ask.startsWith("Két") ? undefined : "en"}>
                {clue.ask}
              </p>
              {clue.options ? (
                <div className="replies" lang="en">
                  {clue.options.map((o, i) => (
                    <button
                      key={o}
                      disabled={still || tried.includes(o)}
                      onClick={() => answer(o)}
                    >
                      <kbd>{i + 1}</kbd>
                      {o}
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  <small lang="en">
                    {clue.right[0] + " _".repeat(clue.right.length - 1)}
                  </small>
                  <TypeBox take={answer} disabled={still} />
                  <button
                    className="peek"
                    disabled={still}
                    onClick={() => {
                      wrong(clue.right + " · " + clue.card.meaning);
                      solve([...solved, open as Place]);
                    }}
                  >
                    Phá khóa (mất 8 giây)
                  </button>
                </>
              )}
            </>
          )
        ) : (
          <>
            <p lang="en">“{room.note}”</p>
            <div className="keypad">
              <output aria-label="Mã đã bấm">
                {code.padEnd(3, "•").split("").join(" ")}
              </output>
              {"123456789".split("").map((d) => (
                <button
                  key={d}
                  disabled={still || out}
                  onClick={() => press(d)}
                >
                  {d}
                </button>
              ))}
              <button
                aria-label="Xóa"
                disabled={still || !code}
                onClick={() => dial(code.slice(0, -1))}
              >
                <Delete />
              </button>
            </div>
          </>
        )}
      </div>
      <News
        run={run}
        hint="Giải bàn, tranh, kệ để lấy ba con số. Tờ giấy trên cửa cho biết bấm số nào trước."
      />
    </div>
  );
}

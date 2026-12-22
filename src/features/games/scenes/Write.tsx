import { useEffect, useRef, useState } from "react";
import { Check, Circle, Send } from "lucide-react";
import { names } from "../../episode/content";
import { Veil } from "../arcade/arcade";
import { long, tokens, uses, type Prompt } from "../bank/writing";
import { play } from "../fx/sound";
import { foreign, speak, type Card, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { talk } from "./talk";
const least = 4;
// The friends have Vietnamese names, which are fine to type with accents.
const cast = /Giáp|Phúc|Hiền/gi;
type Said = { by: Prompt["speaker"] | "me"; text: string; vi?: boolean };
/** A chat that never ends: every message has to be answered in your words. */
export default function Chat({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: Infinity });
  const { still, arcade } = run;
  const [turn] = useState(() => talk(pool));
  const [now, ask] = useState(turn);
  const { prompt, extra } = now;
  const [log, say] = useState<Said[]>([]);
  const [text, type] = useState("");
  /** The friend is answering. */
  const [wait, hold] = useState(false);
  const feed = useRef<HTMLDivElement>(null);
  const mine = text.trim();
  const goals = [
    ...prompt.words.map(({ forms, vi }) => ({
      label: forms[0] + " (" + vi + ")",
      met: uses(text, forms),
    })),
    { label: least + " từ trở lên", met: long(text, least) },
  ];
  const ready = goals.every((g) => g.met) && !still && !wait;
  const line = (p: Prompt): Said => ({
    by: p.speaker,
    text: p.ask,
    vi: !p.reply,
  });
  useEffect(() => {
    feed.current?.scrollTo({ top: feed.current.scrollHeight });
  }, [log, now, wait]);
  useEffect(() => {
    if (!wait || still) return;
    const id = setTimeout(() => {
      play("knock");
      ask(turn());
      hold(false);
    }, 1300);
    return () => clearTimeout(id);
  }, [wait, still, turn]);
  function close(words: string, reply = "") {
    say([
      ...log,
      line(prompt),
      { by: "me", text: words },
      ...(reply ? [{ by: prompt.speaker, text: reply }] : []),
    ]);
    type("");
    hold(true);
  }
  function send() {
    if (!ready) return;
    const lucky = extra.filter((c) => uses(text, [c.text]));
    const size = Math.min(12, new Set(tokens(text)).size);
    play("send");
    speak(mine);
    run.hit(prompt, document.querySelector(".typeBox"), 40 + size * 15);
    lucky.forEach((c: Card) => run.hit(c, undefined, 100));
    run.tell(
      lucky.length
        ? "Thêm điểm vì dùng: " + lucky.map((c) => c.text).join(", ")
        : "Câu mẫu để so: " + prompt.text,
    );
    close(mine, prompt.reply ?? "Nice! I like that.");
  }
  return (
    <div className="runGame">
      <RunHud run={run} label="Chat" />
      <div className="feed" ref={feed}>
        {[...log, ...(wait ? [] : [line(prompt)])].slice(-12).map((m, i) => (
          <p
            key={log.length + ":" + i}
            className={m.by === "me" ? "me" : ""}
            lang={m.vi ? undefined : "en"}
          >
            {m.by !== "me" && (
              <img alt="" src={"/characters/" + m.by + "/happy.webp"} />
            )}
            <span>
              {m.by !== "me" && <small>{names[m.by]}</small>}
              {m.text}
            </span>
          </p>
        ))}
        {wait && <p className="typing">đang gõ…</p>}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <ul className="goals">
        {goals.map(({ label, met }) => (
          <li key={label} className={met ? "met" : ""}>
            {met ? <Check aria-label="Xong" /> : <Circle aria-hidden />}
            {label}
          </li>
        ))}
        {extra.map((c) => (
          <li
            key={c.id}
            className={"extra" + (uses(text, [c.text]) ? " met" : "")}
          >
            +100 {c.text} ({c.meaning})
          </li>
        ))}
      </ul>
      <form
        className="compose"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          className="typeBox"
          lang="en"
          rows={2}
          maxLength={160}
          readOnly={still}
          aria-label="Tin nhắn trả lời"
          placeholder="Trả lời bằng tiếng Anh…"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={text}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
            e.preventDefault();
            if (!e.repeat) send();
          }}
        />
        <button className="action" aria-label="Gửi" disabled={!ready}>
          <Send />
        </button>
      </form>
      <button
        type="button"
        className="peek"
        disabled={still || wait}
        onClick={() => {
          run.miss(prompt, { free: true });
          close(prompt.text);
        }}
      >
        Bí rồi, gửi câu mẫu
      </button>
      {foreign(text.normalize("NFC").replace(cast, "")) ? (
        <p className="message" role="status">
          Có chữ có dấu trong câu. Nếu đang bật bộ gõ tiếng Việt thì tắt đi nhé.
        </p>
      ) : (
        <News
          run={run}
          hint="Trả lời bạn bè bằng câu của mình, có đủ từ được yêu cầu. Web chưa chấm ngữ pháp."
        />
      )}
    </div>
  );
}

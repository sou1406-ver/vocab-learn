import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Episode, Line, Speaker } from "../../data/episode";
import { LetterSlotsInput } from "../../lib/LetterSlotsInput";
import { projectRevealed } from "../../lib/letter-slots-edit";
import { matches, tokens, type Node } from "./engine";
import { play, silence, type Content } from "./content";
const names = {
  giap: "Giáp",
  phuc: "Phúc",
  linh: "Linh",
  hien: "Hiền",
  pet: "Mực",
  narrator: "Lời dẫn",
};
function Portrait({
  who,
  expression,
  active,
}: {
  who: Speaker;
  expression: string;
  active: boolean;
}) {
  const [face, set] = useState(expression);
  return (
    <div className={"portrait " + who + (active ? " speaking" : "")}>
      {face ? (
        <img
          src={"/characters/" + who + "/" + face + ".png"}
          alt={names[who]}
          onError={() => set(face === "neutral" ? "" : "neutral")}
        />
      ) : (
        <span aria-label={names[who]}>{names[who][0]}</span>
      )}
    </div>
  );
}
export function Stage({
  e,
  node,
  children,
  advance,
  image,
}: {
  e: Episode;
  node: Node;
  children: ReactNode;
  advance?: () => void;
  image?: string;
}) {
  const narrator = node.speaker === "narrator";
  return (
    <div
      className="stage"
      onClick={(ev) => {
        if (
          !(ev.target as Element).closest(
            "button,input,form,a,label,select,textarea",
          )
        )
          advance?.();
      }}
    >
      <div
        className="landscape"
        style={{
          backgroundImage:
            'url("' +
            (image ?? "/backgrounds/" + e.setting + ".png") +
            '"),linear-gradient(155deg,#f5dfae,#98c7af 55%,#406c5c)',
        }}
      >
        {!narrator &&
          e.cast.map((who) => {
            const active = who === node.speaker;
            const face =
              (active && "expression" in node && node.expression) || "neutral";
            return (
              <Portrait
                key={who + face}
                active={active}
                who={who}
                expression={face}
              />
            );
          })}
      </div>
      <div className={"dialogue" + (narrator ? " narration" : "")}>
        <strong className="speaker">{names[node.speaker]}</strong>
        {children}
      </div>
    </div>
  );
}
export function Translation({ text }: { text: string }) {
  const [visible, toggle] = useState(false);
  return (
    <>
      <button aria-expanded={visible} onClick={() => toggle(!visible)}>
        {visible ? "Ẩn dịch" : "Dịch"}
      </button>
      {visible && <p lang="vi">{text}</p>}
    </>
  );
}
export function Listen({
  e,
  line,
  rate,
}: {
  e: Episode;
  line: Line;
  rate: number;
}) {
  return <button onClick={() => play(e, line, rate)}>▶ Nghe</button>;
}
function Sentence({
  content,
  line,
  hidden,
}: {
  content: Content;
  line: Line;
  hidden?: string;
}) {
  const [word, set] = useState("");
  return (
    <>
      {" "}
      <div className="english" lang="en">
        {tokens(line.en).map((t, i) =>
          t === hidden ? (
            <span key={i}>____</span>
          ) : i % 2 ? (
            <button
              key={i}
              className={
                "token " +
                (line.words.some((w) => w.form === t) ? "target" : "")
              }
              onClick={() => set(t === word ? "" : t)}
            >
              {t}
            </button>
          ) : (
            t
          ),
        )}
      </div>
      {word && (
        <p className="definition" role="status">
          {word} · {content.lookup(word, line)}
        </p>
      )}
    </>
  );
}
export function Talk({
  content,
  line,
  rate,
  advance,
  image,
}: {
  content: Content;
  line: Line;
  rate: number;
  advance: () => void;
  image?: string;
}) {
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.repeat ||
        e.target !== document.body ||
        ![" ", "Enter"].includes(e.key)
      )
        return;
      e.preventDefault();
      advance();
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  });
  return (
    <Stage e={content.e} node={line} advance={advance} image={image}>
      <Sentence content={content} line={line} />{" "}
      <Listen e={content.e} line={line} rate={rate} />
      <Translation text={line.vi} />
      <button className="forward" onClick={advance}>
        Tiếp →
      </button>
    </Stage>
  );
}
export function Guess({
  answer,
  timed,
  toggle,
  submit,
  result,
  advance,
  initial = "",
  draft,
}: {
  answer: string;
  timed: boolean;
  toggle: () => void;
  submit: (correct: boolean) => void;
  result?: string;
  advance: () => void;
  initial?: string;
  draft?: (v: string) => void;
}) {
  const [value, set] = useState(initial);
  const [left, tick] = useState(25);
  const [hint, reveal] = useState<number[]>([]);
  const submitted = useRef(false);

  const shown = projectRevealed(value, answer, hint);
  function finish(ok: boolean) {
    if (submitted.current || result) return;
    submitted.current = true;
    submit(ok);
  }
  const timeout = useRef(() => finish(false));
  useEffect(() => {
    timeout.current = () => finish(false);
  });
  useEffect(() => {
    if (!timed || result) return;
    if (!left) {
      timeout.current();
      return;
    }
    const timer = setTimeout(() => {
      if (left === 11) reveal([Math.floor(Math.random() * answer.length)]);
      tick(left - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [left, timed, result, answer]);
  if (result)
    return (
      <div role="status">
        <b>
          {result === "ok" ? "Đúng rồi" : "Đáp án"} · {answer}
        </b>{" "}
        <button className="forward" onClick={advance}>
          Tiếp →
        </button>
      </div>
    );
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        if (shown.trim()) finish(matches(shown, answer));
      }}
    >
      <label htmlFor="guess">Gõ từ còn thiếu</label>{" "}
      {timed && (
        <strong>
          {left > 10 ? left - 10 : left} giây {hint.length ? "· Đã gợi ý" : ""}
        </strong>
      )}
      <LetterSlotsInput
        id="guess"

        answer={answer}
        revealed={hint}
        value={value}
        onChange={(v) => {
          set(v);
          draft?.(v);
        }}
      />
      <button type="button" onClick={toggle}>
        {timed ? "Tắt đếm ngược" : "Bật đếm ngược"}
      </button>
      <button className="forward" disabled={!shown.trim() && !result}>
        Kiểm tra
      </button>
    </form>
  );
}
export function Missing({
  content,
  line,
  form,
  children,
  solved,
}: {
  line: Line;
  form: string;
  children: ReactNode;
  solved: boolean;
  content: Content;
}) {
  return (
    <>
      <Sentence
        line={line}
        content={content}
        hidden={solved ? undefined : form}
      />
      <Translation text={line.vi} />
      {children}
    </>
  );
}
export function AutoListen({
  e,
  line,
  rate,
}: {
  e: Episode;
  line: Line;
  rate: number;
}) {
  useEffect(() => {
    play(e, line, rate);
    return silence;
  }, [e, line, rate]);
  return <Listen e={e} line={line} rate={rate} />;
}

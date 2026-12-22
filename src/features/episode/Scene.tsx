import {
  Languages,
  Volume2,
  Lightbulb,
  SkipForward,
  ChevronRight,
  Check,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Episode, Line, Speaker } from "../../data/episode";
import type { Sense } from "../../data/types";
import { posLabel } from "../../data/labels";
import { LetterSlotsInput } from "../../lib/LetterSlotsInput";
import { projectRevealed } from "../../lib/letter-slots-edit";
import { backgroundUrl, matches, tokens, type Node } from "./engine";
import { play, silence, type Content } from "./content";
import { names } from "./content";
export { names };
export function Portrait({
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
          src={"/characters/" + who + "/" + face + ".webp"}
          fetchPriority={active ? "high" : "auto"}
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
      className={
        "stage" +
        (advance ? " talking" : "") +
        ("type" in node ? " branching" : "")
      }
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
        className={image ? "landscape memory" : "landscape"}
        style={{
          backgroundImage:
            'url("' +
            backgroundUrl(e.setting, image) +
            '"),linear-gradient(155deg,#f5dfae,#98c7af 55%,#406c5c)',
        }}
      >
        {/* A memory picture already shows the characters. */}
        {!image &&
          !narrator &&
          [...e.cast]
            .sort(
              (a, b) => Number(a === node.speaker) - Number(b === node.speaker),
            )
            .map((who) => {
              const active = who === node.speaker;
              const face =
                (active && "expression" in node && node.expression) ||
                "neutral";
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
      <button
        className="translate"
        aria-expanded={visible}
        onClick={() => toggle(!visible)}
      >
        <Languages size={18} />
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
  return (
    <button className="listen" onClick={() => play(e, line, rate)}>
      <Volume2 size={19} />
      Nghe
    </button>
  );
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
              aria-pressed={word === t}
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
      <div className="controls">
        <Listen e={content.e} line={line} rate={rate} />
        <Translation text={line.vi} />
        <button className="forward" onClick={advance}>
          Tiếp <ChevronRight size={21} />
        </button>
      </div>
    </Stage>
  );
}
export function Guess({
  answer,
  sense,
  submit,
  skip,
  result,
  advance,
  prompted = false,
  initial = "",
  draft,
}: {
  answer: string;
  sense: Sense;
  submit: (correct: boolean) => void;
  skip: () => void;
  result?: string;
  advance: () => void;
  /** Shows the meaning from the start, for words asked without a sentence. */
  prompted?: boolean;
  initial?: string;
  draft?: (v: string) => void;
}) {
  const [value, set] = useState(initial);
  // The first hint is the meaning. Later ones each reveal a letter.
  const [meaning, showMeaning] = useState(prompted);
  const [letters, reveal] = useState<number[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const submitted = useRef(false);
  const shown = projectRevealed(value, answer, letters);
  const size = Array.from(answer).length;
  const free = Array.from(answer).flatMap((_, i) =>
    letters.includes(i) || shown[i]?.trim() ? [] : [i],
  );
  const hintsLeft =
    !meaning || (letters.length < Math.floor(size / 2) && free.length > 0);
  useEffect(() => {
    // Focusing on a touch device would open the keyboard over the scene.
    if (matchMedia("(hover: hover)").matches)
      input.current?.focus({ preventScroll: true });
  }, []);
  if (result)
    return (
      <div className="outcome" role="status">
        <b>
          {result === "ok" && <Check size={18} />}
          {result === "ok" ? "Đúng rồi" : "Đáp án"} · {answer}
        </b>{" "}
        <button className="forward" onClick={advance}>
          Tiếp <ChevronRight size={21} />
        </button>
      </div>
    );
  return (
    <form
      className="guessForm"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (!shown.trim() || submitted.current) return;
        submitted.current = true;
        submit(matches(shown, answer));
      }}
    >
      <label htmlFor="guess">
        Điền {posLabel(sense.pos)}, {size} chữ cái
      </label>
      <p className="guessHint" role="status">
        {meaning
          ? "Nghĩa: " + sense.meaningVi
          : "Chưa nhớ thì xem gợi ý hoặc bỏ qua."}
      </p>
      <LetterSlotsInput
        id="guess"
        answer={answer}
        revealed={letters}
        value={value}
        inputRef={input}
        onChange={(v) => {
          set(v);
          draft?.(v);
        }}
      />
      <button
        type="button"
        disabled={!hintsLeft}
        onClick={() => {
          if (!meaning) showMeaning(true);
          else reveal([...letters, free[0]]);
          input.current?.focus({ preventScroll: true });
        }}
      >
        <Lightbulb size={17} />
        Gợi ý
      </button>
      <button type="button" className="skip" onClick={skip}>
        <SkipForward size={17} />
        Bỏ qua
      </button>
      <button className="forward" disabled={!shown.trim()}>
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
      {/* The translation gives the word away, so it waits for the answer. */}
      {solved && <Translation text={line.vi} />}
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

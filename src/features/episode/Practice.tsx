import { ChevronRight } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { matches, normalize } from "./engine";
import type { Episode } from "../../data/episode";
import type { Vocabulary } from "./content";
export function Fill({
  answers,
  dictation = false,
  submit,
  result,
  advance,
  initial,
  draft,
}: {
  answers: string[];
  dictation?: boolean;
  submit: (correct: boolean) => void;
  result?: string;
  advance: () => void;
  initial?: string;
  draft: (v: string) => void;
}) {
  const [value, set] = useState(initial ?? "");
  const forward = useRef<HTMLButtonElement>(null);
  const answered = useRef(!!result);
  useEffect(() => {
    if (result && !answered.current)
      forward.current?.focus({ preventScroll: true });
    answered.current = !!result;
  }, [result]);
  const expected = answers[0];
  const target = normalize(expected).split(" ");
  const typed = normalize(value).split(" ");
  const correct = dictation
    ? normalize(value) === normalize(expected)
    : matches(value, ...answers);
  return (
    <form
      onSubmit={(ev) => {
        ev.preventDefault();
        if (!result) submit(correct);
      }}
    >
      <input
        aria-label={dictation ? "Chép chính tả" : "Điền từ"}
        className="fill"
        // Focusing on a touch device would open the keyboard over the prompt.
        autoFocus={matchMedia("(hover: hover)").matches}
        lang="en"
        autoComplete="off"
        spellCheck={false}
        disabled={!!result}
        value={value}
        onChange={(e) => {
          set(e.target.value);
          draft(e.target.value);
        }}
      />
      {result ? (
        <>
          <p role="status" className={"verdict " + result}>
            {result === "ok" ? "Đúng rồi" : <>Chưa đúng. Đáp án: {expected}</>}
          </p>
          {result === "no" && dictation && (
            <p>
              {Array.from(
                {
                  length: Math.max(typed.length, target.length),
                },
                (_, i) =>
                  typed[i] === target[i] ? (
                    typed[i] + " "
                  ) : (
                    <mark key={i}>{typed[i] || "___"} </mark>
                  ),
              )}
            </p>
          )}
          <button
            type="button"
            className="primary"
            ref={forward}
            onKeyDown={(ev) => {
              if (ev.repeat) ev.preventDefault();
            }}
            onClick={advance}
          >
            Tiếp <ChevronRight size={19} />
          </button>
        </>
      ) : (
        <button className="primary" disabled={!value.trim()}>
          Kiểm tra
        </button>
      )}
    </form>
  );
}
export function Writing({
  save,
  e,
  dict,
  submit,
  result,
  advance,
  initial,
  draft,
}: {
  e: Episode;
  dict: Vocabulary;
  save: (text: string) => void;
  submit: (feedback: string) => void;
  result?: string;
  advance: () => void;
  initial?: string;
  draft: (v: string) => void;
}) {
  const controller = useRef(new AbortController());
  useEffect(() => () => controller.current.abort(), []);
  const w = e.part3.writing;
  const [text, set] = useState(initial ?? "");
  const [busy, wait] = useState(false);
  async function send() {
    wait(true);
    save(text);
    let feedback = "Chưa nhận được phản hồi.";
    try {
      const r = await fetch("/api/feedback", {
        method: "POST",
        signal: controller.current.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ episodeId: e.id, text }),
      });
      if (r.status === 501) feedback = "Nhận xét AI chưa bật";
      else if (r.ok) feedback = (await r.json()).feedback || feedback;
    } catch {
      feedback = "Chưa thể kết nối dịch vụ nhận xét.";
    }
    if (controller.current.signal.aborted) return;
    submit(feedback);
    wait(false);
  }
  return (
    <>
      <h2>{w.promptVi}</h2>
      <p className="useWords">
        Dùng từ:{" "}
        {w.useWords.map((id) => (
          <b key={id} lang="en">
            {dict[id].word.text}
          </b>
        ))}
      </p>
      <blockquote>
        Ví dụ: <span lang="en">{w.exampleEn}</span>
      </blockquote>
      <textarea
        className="fill"
        aria-label="Câu của bạn"
        lang="en"
        rows={3}
        maxLength={500}
        value={text}
        disabled={busy || !!result}
        onChange={(ev) => {
          set(ev.target.value);
          draft(ev.target.value);
        }}
      />
      {result ? (
        <>
          <p role="status">{result}</p>
          <button className="primary" onClick={advance}>
            Tiếp <ChevronRight size={19} />
          </button>
        </>
      ) : (
        <button
          className="primary"
          disabled={busy || !text.trim()}
          onClick={send}
        >
          {busy ? "Đang gửi…" : "Lưu câu"}
        </button>
      )}
    </>
  );
}

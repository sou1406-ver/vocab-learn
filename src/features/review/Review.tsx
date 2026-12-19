import { CircleCheck, CircleX } from "lucide-react";
import { useState, useRef } from "react";
import { batch, type Row, type Entry } from "../../data/load";
import type { Progress, Sense } from "../../data/types";
import { eligible, grade, encounter, type History } from "../../lib/srs";
import { day } from "../../lib/date";
import { LetterSlotsInput } from "../../lib/LetterSlotsInput";
import { projectRevealed } from "../../lib/letter-slots-edit";
import { Meaning, Pronounce } from "../dictionary/Dictionary";
type Card = { word: Entry["word"]; sense: Sense };
export async function deck(rows: Row[], history: History) {
  const today = day();
  const due = Object.values(history).filter(
    (p) => p && (p.state === "seen" || !p.recall || p.recall.due <= today),
  );
  const priority = new Set(due.map((p) => p!.senseId));
  const first =
    rows.find((r) => r.id === due[0]?.senseId.split("#")[0]) ??
    rows[Math.floor(Math.random() * rows.length)];
  const entries = await batch(first.batch);
  const cards = entries.flatMap(({ word, senses }) =>
    senses
      .filter((s) => eligible(word, s, history))
      .map((sense) => ({ word, sense })),
  );
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  const score = (c: Card) =>
    priority.has(c.sense.id) ? 0 : history[c.sense.id] ? 2 : 1;
  return cards.sort((a, b) => score(a) - score(b)).slice(0, 10);
}
export function Review({
  rows,
  history,
  write,
}: {
  rows: Row[];
  history: History;
  write: (p: Progress) => void;
}) {
  const [cards, set] = useState<Card[]>([]);
  const [message, status] = useState("");
  const [result, mark] = useState<boolean>();
  const [value, change] = useState("");
  const [hints, hint] = useState<number[]>([]);
  const input = useRef<HTMLInputElement>(null);
  const card = cards[0];
  if (!card)
    return (
      <div className="reviewStart">
        <img src="/characters/linh/happy.webp" alt="" />
        <div>
          <h1>Ôn tập</h1>
          <p>
            Gõ từ tiếng Anh cho 10 nghĩa tiếng Việt. Các từ đến hạn được ưu tiên
            trước.
          </p>
          <p>{message}</p>
          <button
            disabled={message === "Đang tải…"}
            onClick={async () => {
              status("Đang tải…");
              try {
                const picked = await deck(rows, history);
                set(picked);
                status(
                  picked.length
                    ? "Đã hoàn thành lượt ôn."
                    : "Không có nghĩa phù hợp.",
                );
              } catch {
                status("Không tải được lô từ. Thử lại khi có mạng.");
              }
            }}
          >
            Bắt đầu
          </button>
        </div>
      </div>
    );
  const { word, sense } = card;
  const guide = ["linh", "giap", "hien", "phuc", "pet"][
    (10 - cards.length) % 5
  ];
  const expression =
    result === undefined ? "neutral" : result ? "happy" : "surprised";
  const answer = word.text;
  const shown = projectRevealed(value, answer, hints);
  const free = Array.from(answer).flatMap((c, i) =>
    /\p{L}/u.test(c) && !hints.includes(i) && !shown[i]?.trim() ? [i] : [],
  );
  return (
    <article className="reviewCard">
      <div className="reviewPrompt">
        <img alt="" src={"/characters/" + guide + "/" + expression + ".webp"} />
        <div>
          <small>Tự nhớ · Còn {cards.length} nghĩa</small>
          <h2>
            {sense.meaningVi} ({sense.pos})
          </h2>
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (result !== undefined) return;
          const correct = shown.toLowerCase() === answer.toLowerCase();
          mark(correct);
          write(
            grade(history[sense.id] ?? encounter(sense.id), "recall", correct),
          );
        }}
      >
        <label htmlFor="answer">
          {result === undefined ? "Gõ từ tiếng Anh" : "Bạn đã nhập"}
        </label>
        <LetterSlotsInput
          key={sense.id}
          id="answer"
          answer={answer}
          value={value}
          onChange={change}
          revealed={hints}
          inputRef={input}
          graded={result !== undefined}
          disabled={result !== undefined}
        />
        {result === undefined && (
          <>
            <button
              type="button"
              disabled={!free.length}
              onClick={() => {
                hint([...hints, free[Math.floor(Math.random() * free.length)]]);
                input.current?.focus();
              }}
            >
              Gợi ý một chữ
            </button>
            <button className="primary" disabled={!shown.trim()}>
              Kiểm tra
            </button>
          </>
        )}
      </form>
      {result !== undefined && (
        <section className="reviewAnswer">
          <div
            role="status"
            className={result ? "grade correct" : "grade incorrect"}
          >
            {result ? (
              <CircleCheck aria-hidden="true" />
            ) : (
              <CircleX aria-hidden="true" />
            )}
            <div>
              <strong>{result ? "Đúng rồi!" : "Chưa đúng!"}</strong>
              <div>
                {!result && "Đáp án đúng là "}
                <b lang="en">{answer}</b> {word.ipa?.us}
              </div>
            </div>
            <Pronounce word={word} />
          </div>
          <Meaning sense={sense} short />
          <button
            className="primary"
            onClick={() => {
              change("");
              hint([]);
              mark(undefined);
              set(cards.slice(1));
            }}
          >
            Tiếp tục
          </button>
        </section>
      )}
    </article>
  );
}

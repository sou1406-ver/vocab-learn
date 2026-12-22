import {
  ChevronRight,
  CircleCheck,
  CircleX,
  Lightbulb,
  Volume2,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { posLabel } from "../../data/labels";
import { batch, type Row, type Entry } from "../../data/load";
import type { Progress, Sense } from "../../data/types";
import { due, eligible, grade, encounter, type History } from "../../lib/srs";
import { WordPicture } from "../../lib/WordPicture";
import { LetterSlotsInput } from "../../lib/LetterSlotsInput";
import { projectRevealed } from "../../lib/letter-slots-edit";
import { Meaning, Pronounce } from "../dictionary/Dictionary";
type Card = { word: Entry["word"]; sense: Sense };
export async function deck(rows: Row[], history: History) {
  const waiting = due(history);
  const priority = new Set(waiting.map((p) => p.senseId));
  const first =
    rows.find((r) => r.id === waiting[0]?.senseId.split("#")[0]) ??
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
  const forward = useRef<HTMLButtonElement>(null);
  const [answers, log] = useState<{ card: Card; correct: boolean }[]>([]);
  const card = cards[0];
  useEffect(() => {
    (result === undefined ? input : forward).current?.focus({
      preventScroll: true,
    });
  }, [card, result]);
  async function begin() {
    status("Đang tải…");
    try {
      const picked = await deck(rows, history);
      log([]);
      set(picked);
      status(picked.length ? "" : "Không có nghĩa phù hợp.");
    } catch {
      status("Không tải được lô từ. Thử lại khi có mạng.");
    }
  }
  const missed = answers.filter((a) => !a.correct);
  const right = answers.length - missed.length;
  if (!card) {
    const waiting = due(history);
    const queued = waiting.filter((p) => p.state === "seen").length;
    const start = (
      <button disabled={message === "Đang tải…"} onClick={begin}>
        {answers.length ? "Ôn lượt nữa" : "Bắt đầu ôn"}
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    );
    return (
      <>
        <div className="reviewStart">
          <img
            src={
              "/characters/linh/" +
              (missed.length > right ? "neutral" : "happy") +
              ".webp"
            }
            alt=""
          />
          <div>
            <h1>{answers.length ? "Xong lượt ôn" : "Ôn tập"}</h1>
            <p>
              {answers.length
                ? `Bạn nhớ đúng ${right} trên ${answers.length} nghĩa.`
                : "Mỗi lượt có 10 nghĩa. Bạn đọc nghĩa tiếng Việt rồi gõ từ tiếng Anh."}
            </p>
            <dl className="reviewCounts">
              <div>
                <dt>Đến hạn</dt>
                <dd>{waiting.length - queued}</dd>
              </div>
              <div>
                <dt>Hàng chờ</dt>
                <dd>{queued}</dd>
              </div>
            </dl>
            {start}
            {message && <p role="status">{message}</p>}
          </div>
        </div>
        {!!missed.length && (
          <>
            <h2>Từ cần xem lại</h2>
            <div className="grid">
              {missed.map(({ card: { word, sense } }) => (
                <Link
                  key={sense.id}
                  state={{ from: "/review" }}
                  to={"/word/" + word.id}
                >
                  <strong lang="en">
                    {word.text} <small>{word.ipa?.us}</small>
                  </strong>
                  {sense.meaningVi}
                </Link>
              ))}
            </div>
          </>
        )}
      </>
    );
  }
  const total = answers.length + cards.length - (result === undefined ? 0 : 1);
  const { word, sense } = card;
  const guide = ["linh", "giap", "hien", "phuc", "pet"][
    (total - cards.length) % 5
  ];
  const expression =
    result === undefined ? "thinking" : result ? "happy" : "surprised";
  const answer = word.text;
  const shown = projectRevealed(value, answer, hints);
  const free = Array.from(answer).flatMap((c, i) =>
    /\p{L}/u.test(c) && !hints.includes(i) && !shown[i]?.trim() ? [i] : [],
  );
  return (
    <article className="reviewCard">
      <div
        className="reviewSteps"
        role="img"
        aria-label={`Nghĩa ${total - cards.length + 1} trên ${total}`}
      >
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={
              answers[i]
                ? answers[i].correct
                  ? "right"
                  : "wrong"
                : i === total - cards.length
                  ? "now"
                  : undefined
            }
          />
        ))}
      </div>
      <div className="reviewPrompt">
        <img alt="" src={"/characters/" + guide + "/" + expression + ".webp"} />
        <div>
          <small>
            Nghĩa {total - cards.length + 1} / {total}
          </small>
          <h2>
            {sense.meaningVi}{" "}
            <small className="pos">{posLabel(sense.pos)}</small>
          </h2>
        </div>
        <span className="reviewPicture">
          <WordPicture senseId={sense.id} />
        </span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (result !== undefined) return;
          const correct = shown.toLowerCase() === answer.toLowerCase();
          mark(correct);
          log([...answers, { card, correct }]);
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
          <div className="reviewActions">
            <button
              type="button"
              className="quiet"
              disabled={!free.length}
              onClick={() => {
                hint([...hints, free[Math.floor(Math.random() * free.length)]]);
                input.current?.focus();
              }}
            >
              <Lightbulb size={18} aria-hidden="true" />
              Gợi ý một chữ
            </button>
            <button className="primary" disabled={!shown.trim()}>
              Kiểm tra
            </button>
          </div>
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
            <Pronounce
              word={word}
              icon={<Volume2 size={18} aria-hidden="true" />}
            />
          </div>
          <Meaning sense={sense} short />
          <button
            className="primary"
            ref={forward}
            onKeyDown={(e) => {
              // Holding Enter from the answer must not skip the result.
              if (e.repeat) e.preventDefault();
            }}
            onClick={() => {
              change("");
              hint([]);
              mark(undefined);
              set(cards.slice(1));
            }}
          >
            {cards.length > 1 ? "Tiếp tục" : "Xem kết quả"}
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </section>
      )}
    </article>
  );
}

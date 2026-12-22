import {
  ChevronLeft,
  ChevronDown,
  Volume2,
  Gauge,
  Layers3,
  ChevronRight,
  Clapperboard,
  Gamepad2,
  List,
  Check,
  X,
} from "lucide-react";
import { useEffect, useState, lazy, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { encounter, grade, eligible } from "../../lib/srs";
import { Pronounce } from "../dictionary/Dictionary";
import { posLabel } from "../../data/labels";
import type { Line } from "../../data/episode";
import type { Book } from "./storage";
import {
  backgroundUrl,
  next,
  restore,
  route,
  tokens,
  type Run,
} from "./engine";
import { silence, type Content } from "./content";
import {
  Stage,
  Portrait,
  names,
  Talk,
  Guess,
  Translation,
  AutoListen,
  Missing,
  Listen,
} from "./Scene";
import { Fill, Writing } from "./Practice";
const Roots = lazy(() => import("../library/Roots"));
const titles = [
  "",
  "Tập trước",
  "Xem tập",
  "",
  "",
  "",
  "Hiểu câu chuyện",
  "Thẻ từ",
  "Ngữ pháp",
  "Chép chính tả",
  "Lật ô còn trống",
  "Viết câu",
  "Hồi tưởng",
  "Nhật ký ký ức",
];
const phases = [
  { label: "Xem tập", first: 2, steps: 1 },
  { label: "Hiểu và học", first: 6, steps: 3 },
  { label: "Luyện", first: 9, steps: 4 },
];
export default function Player({
  content,
  book,
}: {
  content: Content;
  book: Book;
}) {
  const { e, dict } = content;
  const { history, progress } = book;
  const run = restore(e, book.runs?.[e.id]);
  const { step, index, result, lineId, done } = run;
  const [scene, show] = useState<Line>();
  const [review, study] = useState(-1);
  const [roots, openRoots] = useState(false);
  const [timed, setTimer] = useState(
    localStorage.getItem("episode.timer") !== "off",
  );
  const [rate, speed] = useState(
    localStorage.getItem("episode.rate") === "0.75" ? 0.75 : 1,
  );
  const lines = route(e, run);
  const node = e.script.find((n) => n.id === lineId)!;
  const byId = (id: string) => e.script.find((n) => n.id === id) as Line;
  const first = (id: string) =>
    lines.find((l) => l.words.some((w) => w.senseId === id))!;
  const [expanded, expand] = useState(false);
  const position = lines.findIndex((l) => l.id === lineId);
  const phase = step < 6 ? 0 : step < 9 ? 1 : 2;
  const earlier = Math.max(0, step - phases[phase].first);
  const seen =
    position >= 0
      ? position
      : lines.filter((l) => e.script.indexOf(l) < e.script.indexOf(node))
          .length;
  const length =
    {
      2: lines.length,
      6: e.part2.questions.length,
      7: e.newWords.length,
      8: e.part2.grammar.exercises.length,
      9: e.part3.dictation.length,
      10: run.queue.length,
      12: run.queue.length,
    }[step] ?? 1;
  const within = (step === 2 ? seen : index) / Math.max(1, length);
  const key = [step, lineId, index, review, scene?.id].join("/");
  useEffect(() => {
    window.scrollTo(0, 0);
    return silence;
  }, [key]);
  useEffect(() => {
    if (step === 13) return;
    function press(ev: KeyboardEvent) {
      if (ev.repeat || ev.defaultPrevented || ev.target !== document.body)
        return;
      const panel = document.querySelector(".pagePanel");
      const option = "abc".includes(ev.key.toLowerCase())
        ? "abc".indexOf(ev.key.toLowerCase())
        : "123".indexOf(ev.key);
      const button =
        ev.key === "Enter"
          ? panel?.querySelector<HTMLButtonElement>(
              ".outcome .forward, button.primary:enabled",
            )
          : panel?.querySelectorAll<HTMLButtonElement>(
              ".option:enabled, .choice > button:first-child",
            )[option];
      if (!button) return;
      ev.preventDefault();
      button.click();
    }
    document.addEventListener("keydown", press);
    return () => document.removeEventListener("keydown", press);
  }, [step]);
  function update(change: Partial<Run>) {
    book.record(e.id, { ...run, ...change, updatedAt: Date.now() });
  }
  function move(n: number, i = 0, extra: Partial<Run> = {}) {
    update({ step: n, index: i, result: "", draft: "", ...extra });
  }
  function recall(id: string, ok: boolean) {
    const { sense, word } = dict[id];
    if (eligible(word, sense, history))
      progress(grade(history[id] ?? encounter(id), "recall", ok));
  }
  function advance(option = 0) {
    const id = next(e, node, option);
    const choices =
      "type" in node ? { ...run.choices, [node.id]: option } : run.choices;
    if (id) move(2, 0, { lineId: id, choices });
    else move(6, 0, { choices });
  }
  function finishOptional() {
    const completed = {
      ...done,
      optional: [...new Set([...done.optional, step])],
    };
    if (step === 12) {
      move(13, 0, { done: completed });
      return;
    }
    let n = step + 1;
    let queue: string[] = [];
    if (n === 10) {
      queue = e.newWords.filter((id) => !run.flipped.includes(id));
      if (!queue.length) {
        completed.optional.push(10);
        n = 11;
      }
    }
    if (n === 12)
      queue = [...e.newWords].sort(() => Math.random() - 0.5).slice(0, 5);
    move(n, 0, { done: completed, queue });
  }
  function more(length: number) {
    if (index + 1 < length) move(step, index + 1);
    else finishOptional();
  }
  const draft = (v: string) => update({ draft: v });
  const toggle = () => {
    localStorage.setItem("episode.timer", timed ? "off" : "on");
    setTimer(!timed);
  };
  const common = { initial: run.draft, result, draft };
  function blank(line: Line, id: string, form: string, go: () => void) {
    return (
      <Stage e={e} node={line}>
        {step !== 2 && <AutoListen e={e} line={line} rate={rate} />}
        <Missing content={content} line={line} form={form} solved={!!result}>
          <Guess
            {...common}
            answer={form}
            timed={timed}
            toggle={toggle}
            advance={go}
            submit={(ok) => {
              recall(id, ok);
              update({
                result: ok ? "ok" : "no",
                guesses: {
                  ...run.guesses,
                  [step + "-" + line.id + "-" + index]: ok,
                },
                flipped:
                  ok && e.newWords.includes(id)
                    ? [...new Set([...run.flipped, id])]
                    : run.flipped,
              });
            }}
          />
        </Missing>
        {step === 2 && result && <Listen e={e} line={line} rate={rate} />}
      </Stage>
    );
  }
  function card(i: number) {
    const id = e.newWords[i];
    const { word, sense } = dict[id];
    const line = first(id);
    const phrase = sense.collocations?.[0];
    const form = line.words.find((w) => w.senseId === id)?.form;
    return (
      <article className="vocabCard">
        <small>
          {i + 1} / {e.newWords.length}
        </small>
        <h2>
          {word.text} <small>{word.ipa?.us}</small>{" "}
          <Pronounce word={word} icon={<Volume2 size={18} />} />
        </h2>
        <h3>
          {sense.meaningVi} <small className="pos">{posLabel(sense.pos)}</small>
        </h3>
        {phrase && (
          <p>
            <b lang="en">{phrase.en}</b> {phrase.vi}
          </p>
        )}
        <blockquote className="excerpt">
          <div className="quoteBody">
            {line.speaker !== "narrator" && (
              <Portrait
                key={line.id}
                who={line.speaker}
                expression={line.expression || "neutral"}
                active={false}
              />
            )}
            <div>
              <strong>{names[line.speaker]}</strong>
              <p lang="en">
                {tokens(line.en).map((part, n) =>
                  part === form ? <em key={n}>{part}</em> : part,
                )}
              </p>
            </div>
          </div>
          <Translation text={line.vi} />
          <button onClick={() => show(line)}>
            <Clapperboard size={18} />
            Xem lại cảnh
          </button>
        </blockquote>
        {!!word.family?.length && (
          <details>
            <summary>Họ từ</summary>
            {word.family.map((f, j) => (
              <p key={j}>
                <b lang="en">{f.text}</b> {f.meaning}{" "}
                <small className="pos">{posLabel(f.pos)}</small>
              </p>
            ))}
          </details>
        )}
        <button onClick={() => openRoots(!roots)}>
          {roots ? "Đóng gốc từ" : "Xem gốc từ"}
        </button>
        {roots && <Roots text={word.text} />}
        <button
          className="primary"
          onClick={() => {
            openRoots(false);
            if (review >= 0) {
              study(i + 1 === e.newWords.length ? -1 : i + 1);
              return;
            }
            if (i + 1 < e.newWords.length) {
              move(7, i + 1);
              return;
            }
            for (const sid of e.newWords)
              if (
                !history[sid] &&
                eligible(dict[sid].word, dict[sid].sense, history)
              )
                progress(encounter(sid));
            move(8, 0, { done: { ...done, required: true } });
          }}
        >
          {i + 1 === e.newWords.length ? (
            "Hoàn thành"
          ) : (
            <>
              Thẻ tiếp theo <ChevronRight size={19} />
            </>
          )}
        </button>
      </article>
    );
  }
  function render(): ReactNode {
    if (scene)
      return (
        <>
          <Talk
            content={content}
            line={scene}
            rate={rate}
            advance={() => show(undefined)}
            image={step === 13 ? e.part3.memory.image : undefined}
          />
          <button onClick={() => show(undefined)}>Quay lại</button>
        </>
      );
    if (review >= 0) return card(review);
    switch (step) {
      case 1:
        return (
          <article>
            <p>{e.previously}</p>
            <button className="primary" onClick={() => move(2)}>
              Xem tập <ChevronRight size={19} />
            </button>
          </article>
        );
      case 2: {
        if ("type" in node)
          return (
            <Stage e={e} node={node}>
              <p>{node.promptVi}</p>
              {node.options.map((o, i) => (
                <div className="choice" key={i}>
                  <button onClick={() => advance(i)}>
                    <b aria-hidden="true">{String.fromCharCode(65 + i)}</b>
                    {o.en}
                  </button>
                  <Translation text={o.vi} />
                </div>
              ))}
            </Stage>
          );
        const head = node.words
          .map((w) => dict[w.senseId].sense.unlockAfter)
          .find(
            (id) =>
              id && !["learning", "stable"].includes(history[id]?.state ?? ""),
          );
        if (head) {
          const { word, sense } = dict[head];
          return (
            <article>
              <h2>Ôn từ gốc để mở họ từ</h2>
              <p>
                {word.text} · {sense.meaningVi}
              </p>
              <Guess
                answer={word.text}
                timed={timed}
                toggle={toggle}
                submit={(ok) => recall(head, ok)}
                advance={() => {}}
              />
            </article>
          );
        }
        if (node.guess)
          return blank(node, node.guess.senseId, node.guess.form, () =>
            advance(),
          );
        return (
          <Talk
            content={content}
            line={node}
            rate={rate}
            advance={() => advance()}
          />
        );
      }
      case 6: {
        const qs = e.part2.questions,
          q = qs[index];
        return (
          <article>
            <small>
              Câu {index + 1} / {qs.length}
            </small>
            <h2>{q.q}</h2>
            <Translation text={q.qVi} />
            {q.options.map((o, i) => (
              <button
                className={
                  "option " +
                  (result
                    ? i === q.answer
                      ? "correct"
                      : i === Number(result)
                        ? "incorrect"
                        : ""
                    : "")
                }
                disabled={!!result}
                key={i}
                onClick={() => update({ result: String(i) })}
              >
                <b aria-hidden="true">
                  {result && i === q.answer ? (
                    <Check size={17} />
                  ) : result && Number(result) === i ? (
                    <X size={17} />
                  ) : (
                    String.fromCharCode(i + 65)
                  )}
                </b>
                {o}
              </button>
            ))}
            {result && (
              <>
                <p
                  role="status"
                  className={
                    "verdict " + (Number(result) === q.answer ? "ok" : "no")
                  }
                >
                  {Number(result) === q.answer
                    ? "Đúng rồi"
                    : "Chưa đúng. Đáp án: " + q.options[q.answer]}
                </p>
                <button
                  className="primary"
                  onClick={() =>
                    index + 1 < qs.length ? move(6, index + 1) : move(7)
                  }
                >
                  Tiếp <ChevronRight size={20} />
                </button>
              </>
            )}
          </article>
        );
      }
      case 7:
        return card(index);
      case 8: {
        const g = e.part2.grammar,
          x = g.exercises[index];
        return (
          <article>
            <h2>{g.pattern}</h2>
            <p>{g.explainVi}</p>
            {g.examples.map((id) => (
              <blockquote key={id}>{byId(id).en}</blockquote>
            ))}
            <h3>
              Câu {index + 1} / {g.exercises.length}
            </h3>
            <p>{x.promptVi}</p>
            <Fill
              {...common}
              answers={[x.answer, ...(x.accept ?? [])]}
              submit={(ok) => update({ result: ok ? "ok" : "no" })}
              advance={() => more(g.exercises.length)}
            />
          </article>
        );
      }
      case 9: {
        const ids = e.part3.dictation,
          line = byId(ids[index]);
        return (
          <article>
            <small>
              Câu {index + 1} / {ids.length}
            </small>
            <h2>Nghe và gõ lại cả câu</h2>
            <AutoListen e={e} line={line} rate={rate} />
            <Fill
              {...common}
              dictation
              answers={[line.en]}
              submit={(ok) => {
                if (ok)
                  for (const id of new Set(line.words.map((w) => w.senseId)))
                    if (e.newWords.includes(id)) recall(id, true);
                update({ result: ok ? "ok" : "no" });
              }}
              advance={() => more(ids.length)}
            />
          </article>
        );
      }
      case 10:
      case 12: {
        const id = run.queue[index],
          line = first(id);
        return (
          <>
            <p>
              Lượt {index + 1} / {run.queue.length}
            </p>
            {blank(
              line,
              id,
              line.words.find((w) => w.senseId === id)!.form,
              () => more(run.queue.length),
            )}
          </>
        );
      }
      case 11:
        return (
          <article>
            <Writing
              {...common}
              e={e}
              dict={dict}
              save={(text) => book.writing(e.id, text)}
              submit={(feedback) => {
                update({ result: feedback });
              }}
              advance={() => finishOptional()}
            />
          </article>
        );
      default: {
        const quote = byId(e.part3.memory.quoteLine);
        const count = (match: (state: string) => boolean) =>
          e.newWords.filter((id) => match(history[id]?.state ?? "unseen"))
            .length;
        const pending = [8, 9, 10, 11, 12].find(
          (n) => !done.optional.includes(n),
        );
        return (
          <>
            <Stage e={e} node={quote} image={e.part3.memory.image}>
              <p className="english">{quote.en}</p>
              <p>{quote.vi}</p>
            </Stage>
            <dl className="memoryStats">
              <div>
                <dt>Từ đã gặp</dt>
                <dd>
                  {count((s) => s !== "unseen")}/{e.newWords.length}
                </dd>
              </div>
              <div>
                <dt>Đoán đúng</dt>
                <dd>
                  {run.flipped.length}/{e.newWords.length}
                </dd>
              </div>
              <div>
                <dt>Nhớ ổn định</dt>
                <dd>
                  {count((s) => s === "stable")}/{e.newWords.length}
                </dd>
              </div>
            </dl>
            {pending && (
              <button
                className="primary"
                onClick={() =>
                  move(pending, run.resume?.index ?? 0, {
                    queue: run.queue,
                    draft: run.resume?.draft ?? "",
                    result: run.resume?.result ?? "",
                  })
                }
              >
                Luyện tiếp: {titles[pending]} <ChevronRight size={19} />
              </button>
            )}
            <div className="memoryActions">
              <button onClick={() => show(quote)}>
                <Clapperboard size={18} />
                Xem lại cảnh
              </button>
              <button onClick={() => study(0)}>
                <Layers3 size={18} />
                Ôn từ trong tập
              </button>
              <Link to={"/games?episode=" + e.id}>
                <Gamepad2 size={18} />
                Chơi với từ trong tập
              </Link>
              <Link to="/episodes">
                <List size={18} />
                Danh sách tập
              </Link>
            </div>
            <blockquote>{e.nextTeaser.vi}</blockquote>
          </>
        );
      }
    }
  }
  // Wide screens show a character beside the card, reacting to the answer.
  const art = !scene && (review >= 0 || [1, 6, 7, 8, 9, 11].includes(step));
  const guide = ["linh", "giap", "hien", "phuc"][step % 4];
  const right =
    step === 6
      ? Number(result) === e.part2.questions[index].answer
      : result === "ok";
  const face =
    !result || step === 11 || review >= 0
      ? "neutral"
      : right
        ? "happy"
        : "surprised";
  return (
    <div className="episode player" data-step={step}>
      <div className="episodeTop">
        <Link to="/episodes" aria-label="Danh sách tập">
          <ChevronLeft />
        </Link>
        <div className="sceneTitle" role="heading" aria-level={1}>
          <strong>
            {step === 2 ? e.title.vi : review >= 0 ? "Ôn từ" : titles[step]}
          </strong>
          <small>
            Tập {String(e.number).padStart(2, "0")}{" "}
            {step === 2 && position >= 0
              ? " · Câu " + (position + 1) + " / " + lines.length
              : " · " + e.title.en}
          </small>
        </div>
        <button
          onClick={() => {
            const r = rate === 1 ? 0.75 : 1;
            speed(r);
            localStorage.setItem("episode.rate", String(r));
          }}
          aria-label="Tốc độ phát"
        >
          <Gauge size={18} />
          {rate === 1 ? "1×" : "0,75×"}
        </button>
      </div>
      {step !== 13 && review < 0 && (
        <div className="phases">
          {phases.map((p, i) => (
            <label key={p.label} className={i === phase ? "now" : undefined}>
              <progress
                value={
                  i < phase ? 1 : i > phase ? 0 : (earlier + within) / p.steps
                }
              />
              {p.label}
            </label>
          ))}
        </div>
      )}
      {step !== 13 && (
        <div className="collectionBar">
          <button
            aria-expanded={expanded}
            className="collectToggle"
            aria-controls="collected"
            onClick={() => expand(!expanded)}
          >
            <Layers3 size={17} />
            Bộ sưu tập{" "}
            <strong>
              {run.flipped.length}/{e.newWords.length}
            </strong>
            <ChevronDown size={15} />
          </button>
          <div
            id="collected"
            className={"collection" + (expanded ? " expanded" : "")}
            aria-label="Bộ sưu tập"
          >
            {e.newWords.map((id) => (
              <span
                className={run.flipped.includes(id) ? "found" : ""}
                key={id}
              >
                {run.flipped.includes(id) ? (
                  <>
                    <Check size={13} />
                    <b>{dict[id].word.text}</b>
                  </>
                ) : (
                  "?"
                )}
              </span>
            ))}
          </div>
        </div>
      )}
      <div className={art ? "desk withArt" : "desk"}>
        {art && (
          <div
            className="sideArt"
            aria-hidden="true"
            style={{ backgroundImage: `url("${backgroundUrl(e.setting)}")` }}
          >
            <img key={face} src={`/characters/${guide}/${face}.webp`} alt="" />
          </div>
        )}
        <div className="pagePanel" key={key}>
          {render()}
        </div>
        {step >= 8 && step <= 12 && !scene && (
          <div className="later">
            <span>Đã xem tập · Luyện thêm tùy chọn</span>
            <button
              onClick={() =>
                move(13, 0, {
                  resume: {
                    index,
                    draft: run.draft ?? "",
                    result: result ?? "",
                  },
                })
              }
            >
              Làm sau
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

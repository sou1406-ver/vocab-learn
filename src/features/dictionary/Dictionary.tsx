import { ArrowLeft } from "lucide-react";
import { useEffect, useState, lazy, Suspense } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { batch, type Row, type Entry } from "../../data/load";
import type { Sense, Progress } from "../../data/types";
import { eligible, encounter, type History } from "../../lib/srs";
const Roots = lazy(() => import("../library/Roots"));
export function Library({ rows }: { rows: Row[] }) {
  const [roots, toggle] = useState(false);
  return (
    <>
      <div className="libraryTools">
        <h1>Thư viện</h1>
        <label className="rootSwitch">
          <input
            type="checkbox"
            checked={roots}
            onChange={() => toggle(!roots)}
          />{" "}
          Xem cấu tạo từ
        </label>
      </div>{" "}
      {roots && (
        <Suspense fallback="Đang tải…">
          <Roots />
        </Suspense>
      )}
      <h2>Từ chức năng</h2>
      <div className="grid">
        {rows
          .filter((r) => r.functionWord && !r.compact)
          .sort((a, b) => a.text.localeCompare(b.text, "en"))
          .map((r) => (
            <Link key={r.id} state={{ from: "/library" }} to={"/word/" + r.id}>
              <strong>{r.text}</strong> {r.meaning}
            </Link>
          ))}
      </div>
    </>
  );
}
export function Pronounce({
  word,
  icon = "▶",
}: {
  word: Entry["word"];
  icon?: React.ReactNode;
}) {
  return (
    <button
      onClick={() => {
        if (word.audio?.us) {
          void new Audio(word.audio.us).play();
          return;
        }
        const voice = new SpeechSynthesisUtterance(word.text);
        voice.lang = "en-US";
        speechSynthesis.cancel();
        speechSynthesis.speak(voice);
      }}
      disabled={!word.audio?.us && !("speechSynthesis" in window)}
    >
      {icon} Nghe
    </button>
  );
}
export function Meaning({
  sense: s,
  short = false,
}: {
  sense: Sense;
  short?: boolean;
}) {
  return (
    <>
      <h3>
        {s.pos} · {s.meaningVi}
      </h3>
      {!short && <p>{s.definitionEn}</p>}
      {s.examples?.slice(0, short ? 1 : undefined).map((x) => (
        <blockquote key={x.en}>
          <strong lang="en">{x.en}</strong>
          <br />
          {x.vi}
        </blockquote>
      ))}
      {s.collocations?.slice(0, short ? 1 : undefined).map((c) => (
        <p key={c.en}>
          <b>{c.en}</b> — {c.vi}
        </p>
      ))}
      {!short &&
        Object.entries({
          "Đồng nghĩa": s.synonyms,
          "Trái nghĩa": s.antonyms,
          "Cách dùng": s.usage,
          "Chủ đề": s.topics,
        }).map(([k, v]) =>
          v?.length ? (
            <p key={k}>
              {k} · {v.join(", ")}
            </p>
          ) : null,
        )}
    </>
  );
}
type Props = { rows: Row[]; history: History; queue?: (p: Progress) => void };
export function Detail(props: Props) {
  const { id } = useParams();
  const { state, search } = useLocation();
  const navigate = useNavigate();
  const row = props.rows.find((r) => r.id === id && !r.compact);
  return (
    <>
      <button
        type="button"
        className="dictionaryBack"
        onClick={() =>
          state?.from
            ? navigate(-1)
            : navigate({ pathname: "/", search }, { replace: true })
        }
      >
        <ArrowLeft size={20} aria-hidden="true" />
        Quay lại
      </button>
      {row ? (
        <Article key={row.id} row={row} {...props} />
      ) : (
        <p>Không tìm thấy từ.</p>
      )}
    </>
  );
}
function Article({ row, rows, history, queue }: Props & { row: Row }) {
  const [entry, set] = useState<Entry>();
  const [open, show] = useState("");
  const [failed, fail] = useState(false);
  useEffect(() => {
    batch(row.batch)
      .then((entries) => set(entries.find((x) => x.word.id === row.id)))
      .catch(() => fail(true));
  }, [row]);
  if (failed)
    return <p role="alert">Không tải được lô từ. Kiểm tra kết nối.</p>;
  if (!entry) return <p>Đang tải…</p>;
  const { word: w, senses } = entry;
  return (
    <article className="entry">
      <div className="wordTitle">
        <h2>
          {w.text} <small>{w.ipa?.us}</small> <Pronounce word={w} />
        </h2>
        <p>
          {w.ipa?.uk && "Anh Anh " + w.ipa.uk} {w.forms?.join(" · ")}
        </p>
      </div>
      <div className="definitions">
        {senses.map((s) => (
          <section key={s.id}>
            <Meaning sense={s} />
            {queue && eligible(w, s, history) && !history[s.id] && (
              <button onClick={() => queue(encounter(s.id))}>
                Thêm vào hàng chờ
              </button>
            )}
            {history[s.id]?.state === "seen" && <small>Trong hàng chờ</small>}
          </section>
        ))}
        {!!w.family?.length && (
          <>
            <h3>Họ từ</h3>
            {w.family.map((f, i) => {
              const child = f.compact && rows.find((r) => r.id === f.wordId);
              const unlocked = ["learning", "stable"].includes(
                history[w.senseIds[0]]?.state ?? "",
              );
              return (
                <div key={i}>
                  {child ? (
                    <>
                      <button
                        disabled={!unlocked}
                        onClick={() => show(open === child.id ? "" : child.id)}
                      >
                        {child.text} {unlocked ? "▾" : "· Học nghĩa đầu để mở"}
                      </button>
                      {open === child.id && unlocked && (
                        <Article {...{ rows, history, queue }} row={child} />
                      )}
                    </>
                  ) : (
                    <p>
                      {f.text} ({f.pos}) · {f.meaning}
                    </p>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>
    </article>
  );
}

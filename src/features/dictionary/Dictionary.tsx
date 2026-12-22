import { ArrowLeft, Volume2 } from "lucide-react";
import { useEffect, useState, lazy, Suspense } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { batch, type Row, type Entry } from "../../data/load";
import { posLabel, topicLabel, usageLabel } from "../../data/labels";
import { Notice } from "../../lib/Notice";
import { WordPicture } from "../../lib/WordPicture";
import type { Sense, Progress } from "../../data/types";
import { eligible, encounter, type History } from "../../lib/srs";
const Roots = lazy(() => import("../library/Roots"));
export function Library({ rows }: { rows: Row[] }) {
  const [roots, toggle] = useState(false);
  const words = rows
    .filter((r) => r.functionWord && !r.compact)
    .sort((a, b) => a.text.localeCompare(b.text, "en"));
  return (
    <>
      <div className="libraryTools">
        <h1>Thư viện</h1>
        <div className="tabs" role="group" aria-label="Chọn mục thư viện">
          <button aria-pressed={!roots} onClick={() => toggle(false)}>
            Từ chức năng
          </button>
          <button aria-pressed={roots} onClick={() => toggle(true)}>
            Gốc từ
          </button>
        </div>
      </div>
      {roots ? (
        <>
          <p className="libraryNote">
            Biết một gốc từ thì đoán được nghĩa của cả nhóm. Bấm vào từng gốc để
            xem các từ tạo ra từ nó.
          </p>
          <Suspense fallback="Đang tải…">
            <Roots />
          </Suspense>
        </>
      ) : (
        <>
          <p className="libraryNote">
            {words.length} từ như the, of, be giúp ghép câu. Các từ này chỉ để
            tra, không có trong lịch ôn.
          </p>
          <div className="grid">
            {words.map((r) => (
              <Link
                key={r.id}
                state={{ from: "/library" }}
                to={"/word/" + r.id}
              >
                <strong lang="en">{r.text}</strong> {r.meaning}
              </Link>
            ))}
          </div>
        </>
      )}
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
      {!short && <WordPicture senseId={s.id} />}
      <h3 className="senseTitle">
        {s.meaningVi} <small className="pos">{posLabel(s.pos)}</small>
      </h3>
      {!short && (
        <p className="senseEn" lang="en">
          {s.definitionEn}
        </p>
      )}
      {s.examples?.slice(0, short ? 1 : undefined).map((x) => (
        <blockquote key={x.en}>
          <strong lang="en">{x.en}</strong>
          <br />
          {x.vi}
        </blockquote>
      ))}
      <dl className="facts">
        {!!s.collocations?.length && (
          <div>
            <dt>Cụm từ</dt>
            <dd>
              {s.collocations.slice(0, short ? 1 : undefined).map((c) => (
                <span className="phrase" key={c.en}>
                  <b lang="en">{c.en}</b> {c.vi}
                </span>
              ))}
            </dd>
          </div>
        )}
        {!short &&
          Object.entries({
            "Đồng nghĩa": s.synonyms,
            "Trái nghĩa": s.antonyms,
            "Cách dùng": s.usage?.map(usageLabel),
            "Chủ đề": s.topics?.map(topicLabel),
          }).map(([k, v]) =>
            v?.length ? (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v.join(", ")}</dd>
              </div>
            ) : null,
          )}
      </dl>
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
            : navigate({ pathname: "/dictionary", search }, { replace: true })
        }
      >
        <ArrowLeft size={20} aria-hidden="true" />
        Quay lại
      </button>
      {row ? (
        <Article key={row.id} row={row} {...props} />
      ) : (
        <Notice pose="phuc-shocked">
          Không tìm thấy từ này. Thử gõ lại vào ô tìm từ ở trên.
        </Notice>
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
    return (
      <Notice pose="hien-flustered" error>
        Không tải được từ này. Kiểm tra kết nối rồi thử lại.
      </Notice>
    );
  if (!entry) return <p>Đang tải…</p>;
  const { word: w, senses } = entry;
  return (
    <article className="entry">
      <div className="wordTitle">
        <h2 lang="en">{w.text}</h2>
        <dl className="facts">
          {w.ipa?.us && (
            <div>
              <dt>Anh Mỹ</dt>
              <dd>{w.ipa.us}</dd>
            </div>
          )}
          {w.ipa?.uk && (
            <div>
              <dt>Anh Anh</dt>
              <dd>{w.ipa.uk}</dd>
            </div>
          )}
          {!!w.forms?.length && (
            <div>
              <dt>Dạng từ</dt>
              <dd lang="en">{w.forms.join(", ")}</dd>
            </div>
          )}
        </dl>
        <Pronounce word={w} icon={<Volume2 size={18} aria-hidden="true" />} />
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
                      <b lang="en">{f.text}</b> {f.meaning}{" "}
                      <small className="pos">{posLabel(f.pos)}</small>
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

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import type { Row } from "../data/load";
import { json } from "../features/episode/content";
import { unlocked, type Listing } from "../features/episode/engine";
import type { Book } from "../features/episode/storage";
import { day } from "../lib/date";
import { due } from "../lib/srs";
import { counts, recent, wordOf } from "../lib/progress";
import "./home.css";
export function useEpisodes(book: Book) {
  const [list, set] = useState<Listing[]>([]);
  useEffect(() => {
    // Pages still link to the episode list when the index is unavailable.
    json<Listing[]>("index")
      .then(set)
      .catch(() => {});
  }, []);
  const runs = book.runs;
  const next =
    runs &&
    list.find((t) => !runs[t.id]?.done.required && unlocked(list, runs, t.id));
  return { list, next };
}
export function Home({
  rows,
  book,
  uid,
}: {
  rows: Row[];
  book: Book;
  uid: string;
}) {
  const { list, next } = useEpisodes(book);
  const run = next && book.runs?.[next.id];
  const finished = !!list.length && !!book.runs && !next;
  const waiting = uid ? due(book.history).length : 0;
  const today = day();
  const reviewed = Object.values(book.history).filter(
    (p) => p?.recall?.lastReviewed === today,
  ).length;
  const met = recent(book.history, rows, 6);
  const { known, learning, seen } = counts(book.history);
  return (
    <div className="home">
      <h1>
        Hôm nay <em>học gì?</em>
      </h1>
      <Link
        className="homeEpisode"
        to={next ? "/episode/" + next.id : "/episodes"}
      >
        <img src="/backgrounds/nhom.webp" alt="" fetchPriority="high" />
        <div>
          <small>
            {next
              ? "Tập " +
                String(next.number).padStart(2, "0") +
                (run
                  ? " · Đang ở phần " +
                    (run.step < 6 ? "xem tập" : "hiểu và học")
                  : " · Khoảng 10 phút")
              : finished
                ? "Đã xem hết các tập hiện có"
                : "Học theo tập"}
          </small>
          <strong>{next?.title.vi ?? "Chuyện trong ngõ"}</strong>
          {next && <span lang="en">{next.title.en}</span>}
          <b>
            {run ? "Học tiếp" : finished ? "Xem lại tập cũ" : "Bắt đầu"}
            <ChevronRight size={20} aria-hidden="true" />
          </b>
        </div>
      </Link>
      <div className="homeTasks">
        <Link className="toReview" to="/review">
          <img src="/characters/linh/thinking.webp" alt="" />
          <span>
            Ôn tập
            <strong>
              {waiting
                ? waiting.toLocaleString("vi-VN") + " nghĩa cần ôn"
                : uid
                  ? "Hôm nay đã ôn đủ"
                  : "Nhớ từ đúng lịch"}
            </strong>
            {!!reviewed && <small>Hôm nay đã ôn {reviewed} nghĩa</small>}
          </span>
          <ArrowUpRight aria-hidden="true" />
        </Link>
        <Link className="toGames" to="/games">
          <img src="/characters/giap/happy.webp" alt="" />
          <span>
            Trò chơi
            <strong>Chơi với từ vựng</strong>
          </span>
          <ArrowUpRight aria-hidden="true" />
        </Link>
      </div>
      <Link className="homeProgress" to="/me">
        <dl>
          <div>
            <dt>Nhớ lâu</dt>
            <dd>{known}</dd>
          </div>
          <div>
            <dt>Đang học</dt>
            <dd>{learning}</dd>
          </div>
          <div>
            <dt>Mới gặp</dt>
            <dd>{seen}</dd>
          </div>
        </dl>
        <span>
          Xem tiến độ <ChevronRight size={18} aria-hidden="true" />
        </span>
      </Link>
      {!!met.length && (
        <>
          <h2>Từ mới gặp gần đây</h2>
          <Words items={met} from="/" />
        </>
      )}
    </div>
  );
}
export function Words({
  items,
  from,
}: {
  items: ReturnType<typeof recent>;
  from: string;
}) {
  return (
    <div className="grid">
      {items.map(({ row, progress }) => (
        <Link
          key={progress.senseId}
          state={{ from }}
          to={"/word/" + wordOf(progress.senseId)}
        >
          <strong lang="en">
            {row.text} <small>{row.us}</small>
          </strong>
          {row.meaning}
        </Link>
      ))}
    </div>
  );
}

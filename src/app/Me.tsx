import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, LockKeyhole, LogIn, LogOut } from "lucide-react";
import type { Row } from "../data/load";
import { unlocked } from "../features/episode/engine";
import type { Book } from "../features/episode/storage";
import { configured, profile } from "../lib/firebase";
import { boxes, counts, forgotten, weeks } from "../lib/progress";
import { useEpisodes, Words } from "./Home";
export function Me({
  rows,
  book,
  uid,
  toggle,
}: {
  rows: Row[];
  book: Book;
  uid: string;
  toggle: () => void;
}) {
  const { list } = useEpisodes(book);
  const [broken, breakPhoto] = useState(false);
  const user = uid ? profile() : null;
  const { known, learning, seen } = counts(book.history);
  const total = rows.filter((r) => !r.compact && !r.functionWord).length;
  const hard = forgotten(book.history, rows, 6);
  const runs = book.runs ?? {};
  return (
    <div className="me">
      <div className="profile">
        <img
          src={
            user?.photo && !broken ? user.photo : "/characters/pet/happy.webp"
          }
          referrerPolicy="no-referrer"
          onError={() => breakPhoto(true)}
          alt=""
        />
        <div>
          <h1>{user?.name || (uid ? "Tài khoản của bạn" : "Khách")}</h1>
          <p>
            {uid
              ? user?.email
              : "Tiến độ đang lưu trên máy này. Đăng nhập để giữ tiến độ trên mọi máy."}
          </p>
        </div>
        <button
          className={uid ? "quiet" : undefined}
          disabled={!configured}
          onClick={toggle}
        >
          {uid ? <LogOut size={18} /> : <LogIn size={18} />}
          {uid ? "Đăng xuất" : "Đăng nhập Google"}
        </button>
      </div>
      <div className="known">
        <p>
          <strong>{known.toLocaleString("vi-VN")}</strong> từ nhớ lâu trên{" "}
          {total.toLocaleString("vi-VN")} từ cần học
        </p>
        <progress value={known} max={total} aria-label="Từ nhớ lâu" />
        <dl>
          <div>
            <dt>Đang học</dt>
            <dd>{learning.toLocaleString("vi-VN")}</dd>
          </div>
          <div>
            <dt>Mới gặp</dt>
            <dd>{seen.toLocaleString("vi-VN")}</dd>
          </div>
        </dl>
        <small>
          Một từ được tính là nhớ lâu khi lịch ôn đã giãn ra từ 30 ngày trở lên.
        </small>
      </div>
      <div className="charts">
        <Bars
          title="Từ mới gặp theo tuần"
          note="Tính từ thứ Hai mỗi tuần, tuần này ở cuối."
          empty="Xem một tập để gặp từ mới."
          items={weeks(book.history).map((w, i, all) => ({
            label:
              i === all.length - 1
                ? "Tuần này"
                : w.start.slice(8) + "/" + w.start.slice(5, 7),
            count: w.count,
          }))}
        />
        <Bars
          title="Độ giãn của lịch ôn"
          note="Nhớ đúng thì lần ôn sau xa hơn, càng về cuối càng nhớ lâu."
          empty="Ôn một lượt để từ vào lịch."
          items={boxes(book.history).map((b) => ({
            label: b.days + " ngày",
            count: b.count,
          }))}
        />
      </div>
      <h2>Các tập</h2>
      <ul className="meEpisodes">
        {list.map((t) => {
          const run = runs[t.id];
          const label = (
            <>
              <b>{String(t.number).padStart(2, "0")}</b>
              <span>
                {t.title.vi}
                <small>
                  {run?.done.required
                    ? "Đã xem · Luyện thêm " +
                      run.done.optional.length +
                      "/5 bài"
                    : run
                      ? "Đang xem"
                      : unlocked(list, runs, t.id)
                        ? "Chưa xem"
                        : "Chưa mở"}
                </small>
              </span>
            </>
          );
          return (
            <li key={t.id}>
              {unlocked(list, runs, t.id) ? (
                <Link to={"/episode/" + t.id}>
                  {label}
                  {run?.done.required ? (
                    <Check aria-hidden="true" />
                  ) : (
                    <ArrowUpRight aria-hidden="true" />
                  )}
                </Link>
              ) : (
                <div>
                  {label}
                  <LockKeyhole size={20} aria-hidden="true" />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {!!hard.length && (
        <>
          <h2>Từ hay quên</h2>
          <Words items={hard} from="/me" />
        </>
      )}
    </div>
  );
}
function Bars({
  title,
  note,
  empty,
  items,
}: {
  title: string;
  note: string;
  empty: string;
  items: { label: string; count: number }[];
}) {
  const top = Math.max(...items.map((i) => i.count));
  return (
    <figure>
      <figcaption>
        <strong>{title}</strong>
        {top ? note : empty}
      </figcaption>
      {!!top && (
        <ol className="bars">
          {items.map((i) => (
            <li key={i.label}>
              <span>{i.label}</span>
              <i
                aria-hidden="true"
                style={{ height: (i.count / top) * 100 + "%" }}
              />
              <b>{i.count}</b>
            </li>
          ))}
        </ol>
      )}
    </figure>
  );
}

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Row } from "../../data/load";
import { json, loadEpisode, type Content } from "./content";
import { unlocked, type Listing } from "./engine";
import type { Book } from "./storage";
import { Notice } from "../../lib/Notice";
import Player from "./Player";
import { ArrowUpRight, Check, LockKeyhole } from "lucide-react";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/900.css";
import "./episode.css";
export default function Episodes({ rows, book }: { rows: Row[]; book: Book }) {
  const { id } = useParams();
  const [list, set] = useState<Listing[]>([]);
  const [data, load] = useState<Content>();
  const [error, fail] = useState(false);
  const runs = book.runs;
  const open = !!(runs && id && unlocked(list, runs, id));
  useEffect(() => {
    json<Listing[]>("index")
      .then(set)
      .catch(() => fail(true));
  }, []);
  useEffect(() => {
    let alive = true;
    if (open && id)
      loadEpisode(id, rows)
        .then((d) => {
          if (alive) load(d);
        })
        .catch(() => {
          if (alive) fail(true);
        });
    return () => {
      alive = false;
    };
  }, [id, open, rows]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);
  if (error)
    return (
      <Notice pose="hien-flustered" error>
        Chưa tải được tập. Hãy kiểm tra kết nối và tải lại.
      </Notice>
    );
  if (!runs || !list.length)
    return <Notice pose="pet-sleepy">Đang mở sổ tập…</Notice>;
  if (id && open)
    return data?.e.id === id ? (
      <Player key={id} content={data} book={book} />
    ) : (
      <Notice pose="pet-sleepy">Đang tải tập…</Notice>
    );
  const next = list.find(
    (t) => !runs[t.id]?.done.required && unlocked(list, runs, t.id),
  );
  return (
    <div className="episode shelf">
      <div className="cover">
        <img
          fetchPriority="high"
          src="/backgrounds/nhom.webp"
          alt="Giáp, Phúc, Mực, Hiền và Linh trong ngõ"
        />
        <h1>
          Chuyện <em>trong ngõ</em>
        </h1>
      </div>
      <div className="chapters">
        <div className="shelfCount">
          <strong>Danh sách tập</strong>
          <span>
            {list.filter((t) => runs[t.id]?.done.required).length} /{" "}
            {list.length} đã xem
          </span>
        </div>
        {id && <p>Hoàn thành phần bắt buộc của tập trước để mở tập này.</p>}
        {list.map((item) => {
          const r = runs[item.id];
          const label = (
            <>
              <span className="number" aria-label={"Tập " + item.number}>
                {String(item.number).padStart(2, "0")}
              </span>
              <div>
                <h2>{item.title.vi}</h2>
                <small lang="en">{item.title.en}</small>
              </div>
            </>
          );
          return unlocked(list, runs, item.id) ? (
            <Link
              className={
                "chapter" +
                (item === next ? " next" : "") +
                (r?.done.required ? " seen" : "")
              }
              key={item.id}
              to={"/episode/" + item.id}
            >
              {label}
              {r?.done.required && (
                <img
                  className="scene"
                  src={"/memories/" + item.id + ".webp"}
                  loading="lazy"
                  alt=""
                />
              )}
              <b>
                {r?.done.required && <Check size={17} />}
                {r?.step === 13
                  ? "Nhật ký ký ức"
                  : r?.done.required
                    ? "Luyện tiếp · Xong " + r.done.optional.length + "/5 bài"
                    : r
                      ? "Tiếp tục"
                      : "Bắt đầu"}{" "}
                <ArrowUpRight size={19} />
              </b>
            </Link>
          ) : (
            <div className="chapter locked" key={item.id}>
              {label}
              <b>
                <LockKeyhole size={15} />
                Chưa mở
              </b>
            </div>
          );
        })}
      </div>
    </div>
  );
}

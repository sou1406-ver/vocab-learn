import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Row } from "../../data/load";
import { json, loadEpisode, type Content } from "./content";
import { unlocked, type Listing } from "./engine";
import type { Book } from "./storage";
import Player from "./Player";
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
  if (error)
    return (
      <p role="alert">Chưa tải được tập. Hãy kiểm tra kết nối và tải lại.</p>
    );
  if (!runs || !list.length) return <p>Đang mở sổ tập…</p>;
  if (id && open)
    return data?.e.id === id ? (
      <Player key={id} content={data} book={book} />
    ) : (
      <p>Đang tải tập…</p>
    );
  return (
    <div className="episode">
      <h1>Chuyện trong ngõ</h1>
      {id && <p>Hoàn thành phần bắt buộc của tập trước để mở tập này.</p>}
      {list.map((item) => {
        const r = runs[item.id];
        const label = (
          <>
            <small>
              Tập {item.number} · {item.title.en}
            </small>
            <h2>{item.title.vi}</h2>
          </>
        );
        return unlocked(list, runs, item.id) ? (
          <Link className="chapter" key={item.id} to={"/episode/" + item.id}>
            {label}
            <b>
              {r?.step === 13
                ? "Nhật ký ký ức"
                : r?.done.required
                  ? "Đã xem · Luyện tiếp"
                  : r
                    ? "Tiếp tục"
                    : "Bắt đầu"}{" "}
              →
            </b>
          </Link>
        ) : (
          <div className="chapter locked" key={item.id}>
            {label}Chưa mở
          </div>
        );
      })}
    </div>
  );
}

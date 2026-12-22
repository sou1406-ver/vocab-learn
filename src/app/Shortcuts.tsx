import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { json } from "../features/episode/content";
import { unlocked, type Listing } from "../features/episode/engine";
import type { Book } from "../features/episode/storage";
import { due } from "../lib/srs";
export function Shortcuts({ book, uid }: { book: Book; uid: string }) {
  const [list, set] = useState<Listing[]>([]);
  useEffect(() => {
    // The card falls back to the episode list when the index is unavailable.
    json<Listing[]>("index")
      .then(set)
      .catch(() => {});
  }, []);
  const runs = book.runs;
  const next =
    runs &&
    list.find((t) => !runs[t.id]?.done.required && unlocked(list, runs, t.id));
  const waiting = uid ? due(book.history).length : 0;
  return (
    <div className="shortcuts">
      <Link
        className="toEpisode"
        to={next ? "/episode/" + next.id : "/episodes"}
      >
        <img src="/backgrounds/nhom.webp" alt="" />
        <span>
          {next
            ? (runs?.[next.id] ? "Học tiếp" : "Bắt đầu") +
              " · Tập " +
              String(next.number).padStart(2, "0")
            : "Học theo tập"}
          <strong>{next?.title.vi ?? "Chuyện trong ngõ"}</strong>
        </span>
        <ArrowUpRight aria-hidden="true" />
      </Link>
      <Link className="toReview" to="/review">
        <img src="/characters/linh/happy.webp" alt="" />
        <span>
          Ôn tập
          <strong>
            {waiting
              ? waiting.toLocaleString("vi-VN") + " nghĩa cần ôn"
              : uid
                ? "Hôm nay đã ôn đủ"
                : "Nhớ từ đúng lịch"}
          </strong>
        </span>
        <ArrowUpRight aria-hidden="true" />
      </Link>
      <Link className="toGames" to="/games">
        <img src="/characters/giap/happy.webp" alt="" />
        <span>
          Luyện từ<strong>Phòng chơi</strong>
        </span>
        <ArrowUpRight aria-hidden="true" />
      </Link>
    </div>
  );
}

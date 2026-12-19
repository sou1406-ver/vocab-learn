import { useEffect, useMemo, useRef } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Row } from "../../data/load";

const perPage = 24;
export function WordList({ rows }: { rows: Row[] }) {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const previous = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (!previous.current) return;
    const frame = requestAnimationFrame(() => {
      previous.current?.focus({ preventScroll: true });
      previous.current?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [state]);
  const title = useRef<HTMLHeadingElement>(null);
  const words = useMemo(
    () =>
      rows
        .filter((r) => !r.compact)
        .sort((a, b) => a.text.localeCompare(b.text, "en")),
    [rows],
  );
  const initials = useMemo(
    () => ["", ...new Set(words.map((r) => r.text[0].toUpperCase()))],
    [words],
  );
  const filter = params.get("letter") ?? "";
  const letter = initials.includes(filter) ? filter : "";
  const group = letter
    ? words.filter((r) => r.text[0].toUpperCase() === letter)
    : words;
  const count = Math.ceil(group.length / perPage);
  const page = Math.min(
    count,
    Math.max(1, Math.floor(Number(params.get("page"))) || 1),
  );
  const offset = (page - 1) * perPage;
  function go(initial: string, n: number) {
    setParams({
      ...(initial && { letter: initial }),
      ...(n > 1 && { page: String(n) }),
    });
    title.current?.focus({ preventScroll: true });
    title.current?.scrollIntoView({ block: "start" });
  }
  return (
    <div className="wordList">
      <h2 className="wordHeading" tabIndex={-1} ref={title}>
        Từ điển A–Z
      </h2>
      <p>
        {words.length.toLocaleString("vi-VN")} mục tra cứu ·{" "}
        {(rows.length - words.length).toLocaleString("vi-VN")} từ rút gọn trong
        họ từ
      </p>
      <div className="initials" role="group" aria-label="Lọc theo chữ cái">
        {initials.map((l) => (
          <button key={l} aria-pressed={letter === l} onClick={() => go(l, 1)}>
            {l || "Tất cả"}
          </button>
        ))}
      </div>
      <div className="wordPages">
        <button
          disabled={page === 1}
          onClick={() => go(letter, page - 1)}
          aria-label="Trang trước"
        >
          <ChevronLeft />
        </button>
        <select
          aria-label="Chọn trang"
          value={page}
          onChange={(e) => go(letter, Number(e.target.value))}
        >
          {Array.from({ length: count }, (_, i) => (
            <option value={i + 1} key={i}>
              Trang {i + 1}/{count} · {group[i * perPage].text}
            </option>
          ))}
        </select>
        <button
          disabled={page === count}
          onClick={() => go(letter, page + 1)}
          aria-label="Trang sau"
        >
          <ChevronRight />
        </button>
      </div>
      <div className="grid">
        {group.slice(offset, offset + perPage).map((r) => (
          <Link
            key={r.id}
            ref={state?.word === r.id ? previous : undefined}
            to={{ pathname: "/word/" + r.id, search: params.toString() }}
          >
            <strong>
              {r.text} <small lang="en">{r.us}</small>
            </strong>
            {r.meaning}
          </Link>
        ))}
      </div>
      <div className="wordPages">
        <button disabled={page === 1} onClick={() => go(letter, page - 1)}>
          Trang trước
        </button>
        <span aria-live="polite">
          {page} / {count}
        </span>
        <button disabled={page === count} onClick={() => go(letter, page + 1)}>
          Trang sau
        </button>
      </div>
    </div>
  );
}

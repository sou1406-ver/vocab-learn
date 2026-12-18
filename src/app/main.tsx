import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { index, type Row } from "../data/load";
import { subscribe, login, logout, save, configured } from "../lib/firebase";
import type { History } from "../lib/srs";
import type { Progress } from "../data/types";
import { Library, Detail } from "../features/dictionary/Dictionary";
import { Review } from "../features/review/Review";
import "./style.css";
import "../lib/slots.css";
import { useBook } from "../features/episode/storage";
const Episodes = lazy(() => import("../features/episode/Episodes"));
const Games = lazy(() => import("../features/games/Games"));
function Search({ rows }: { rows: Row[] }) {
  const [query, set] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const location = useLocation();
  useEffect(() => {
    set("");
  }, [location]);
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        input.current?.select();
      }
    }
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, []);
  const q = query.trim().toLowerCase();
  const matches = q
    ? rows
        .filter((r) => !r.compact && r.text.toLowerCase().startsWith(q))
        .sort((a, b) => a.text.length - b.text.length)
        .slice(0, 12)
    : [];
  return (
    <div className="search">
      <input
        type="search"
        aria-label="Tra từ"
        aria-keyshortcuts="Control+k Meta+k"
        placeholder="Tra từ tiếng Anh     Ctrl + K"
        ref={input}
        value={query}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") set("");
        }}
      />
      {q && (
        <div className="matches">
          {matches.length
            ? matches.map((r) => (
                <Link key={r.id} to={"/word/" + r.id}>
                  <b>{r.text}</b> {r.us} · {r.pos} · {r.meaning}
                </Link>
              ))
            : "Không tìm thấy từ"}
        </div>
      )}
    </div>
  );
}
function App() {
  const [rows, setRows] = useState<Row[]>([]);
  const [error, report] = useState("");
  const [{ uid, history, pending }, session] = useState({
    uid: "",
    history: {} as History,
    pending: false,
  });
  useEffect(() => {
    index()
      .then(setRows)
      .catch(() => report("Không tải được chỉ mục. Hãy tải lại trang."));
    return subscribe(
      (uid, history, pending) => session({ uid, history, pending }),
      () => report("Không đọc được tiến độ. Kiểm tra quyền Firestore."),
    );
  }, []);
  const book = useBook(uid, history);
  const write = (p: Progress) => {
    save(uid, p).catch(() =>
      report("Không lưu được tiến độ. Kiểm tra đăng nhập và quyền ghi."),
    );
  };
  return (
    <main>
      <header>
        <Link to="/">
          <strong>Vocab Learn</strong>
        </Link>
        <Link to="/episodes">Tập học</Link>
        <Link to="/library">Thư viện</Link>
        <Link to="/games">Trò chơi</Link>
        <Link to="/review">Ôn thử</Link>
        <button
          disabled={!configured}
          onClick={() => {
            report("");
            (uid ? logout() : login()).catch((e) =>
              report("Lỗi xác thực Google · " + e.code),
            );
          }}
        >
          {uid ? "Đăng xuất" : "Đăng nhập Google"}
        </button>
      </header>
      {pending && <p>Đang chờ đồng bộ…</p>}
      {error && <p role="alert">{error}</p>}
      {book.error && <p role="alert">{book.error}</p>}
      <Search rows={rows} />
      {!!rows.length && (
        <Suspense fallback="Đang tải…">
          <Routes>
            <Route
              path="/"
              element={
                <>
                  <h1>Tra từ tiếng Anh</h1>
                  <p>Chọn một từ để xem cách dùng, ví dụ và họ từ.</p>
                  <div className="grid">
                    {rows
                      .filter((r) => !r.compact && !r.functionWord)
                      .slice(0, 9)
                      .map((r) => (
                        <Link key={r.id} to={"/word/" + r.id}>
                          <b>{r.text}</b>
                          <br />
                          {r.meaning}
                        </Link>
                      ))}
                  </div>
                </>
              }
            />
            <Route path="/library" element={<Library rows={rows} />} />
            <Route
              path="/word/:id"
              element={
                <Detail
                  rows={rows}
                  history={history}
                  queue={uid ? write : undefined}
                />
              }
            />
            <Route
              path="/review"
              element={
                uid ? (
                  <Review
                    key={uid}
                    rows={rows}
                    history={history}
                    write={write}
                  />
                ) : (
                  <p>
                    {configured
                      ? "Đăng nhập Google để ôn và lưu tiến độ."
                      : "Cần cấu hình Firebase để đăng nhập và ôn thử."}
                  </p>
                )
              }
            />
            <Route
              path="/episodes"
              element={<Episodes rows={rows} book={book} />}
            />
            <Route
              path="/episode/:id"
              element={<Episodes rows={rows} book={book} />}
            />
            <Route path="/games" element={<Games rows={rows} book={book} />} />
          </Routes>
        </Suspense>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);

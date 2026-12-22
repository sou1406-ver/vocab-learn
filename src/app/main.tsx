import { WordList } from "../features/dictionary/WordList";
import {
  Activity,
  useLayoutEffect,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Routes,
  Route,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
import { Home } from "./Home";
import { Me } from "./Me";
import { posLabel } from "../data/labels";
import { index, type Row } from "../data/load";
import { subscribe, login, logout, save, configured } from "../lib/firebase";
import { Notice } from "../lib/Notice";
import type { History } from "../lib/srs";
import type { Progress } from "../data/types";
import { Library, Detail } from "../features/dictionary/Dictionary";
import { Review } from "../features/review/Review";
import {
  BookOpen,
  Gamepad2,
  LibraryBig,
  Search as Magnifier,
  RotateCcw,
  ArrowUpRight,
  House,
  LogIn,
  CircleUserRound,
} from "lucide-react";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/900.css";
import "./style.css";
import "./shell.css";
import "./desktop.css";
import "../lib/slots.css";
import { useBook } from "../features/episode/storage";
const Episodes = lazy(() => import("../features/episode/Episodes"));
const Games = lazy(() => import("../features/games/Games"));
const pages = [
  { path: "/", label: "Trang chủ", Icon: House },
  { path: "/episodes", label: "Tập học", Icon: BookOpen },
  { path: "/dictionary", label: "Tra từ", Icon: Magnifier },
  { path: "/review", label: "Ôn tập", Icon: RotateCcw },
  { path: "/games", label: "Trò chơi", Icon: Gamepad2 },
  { path: "/library", label: "Thư viện", Icon: LibraryBig },
];
function Search({ rows }: { rows: Row[] }) {
  const [query, set] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  function wordState(id: string) {
    return location.pathname === "/word/" + id
      ? location.state
      : { from: location.state?.from ?? location.pathname };
  }
  useEffect(() => {
    set("");
  }, [location]);
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        input.current?.focus();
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
    <div
      className="search"
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Escape") {
          set("");
          input.current?.focus();
          return;
        }
        if (!matches.length || !["ArrowDown", "ArrowUp"].includes(e.key))
          return;
        e.preventDefault();
        const links = Array.from(e.currentTarget.querySelectorAll("a"));
        const current = links.indexOf(
          document.activeElement as HTMLAnchorElement,
        );
        const next =
          current < 0
            ? e.key === "ArrowDown"
              ? 0
              : links.length - 1
            : current + (e.key === "ArrowDown" ? 1 : -1);
        (links[next] ?? input.current)?.focus();
      }}
    >
      <div className="lookup">
        <Magnifier aria-hidden="true" />
        <input
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          aria-label="Tra từ"
          aria-keyshortcuts="Control+k Meta+k"
          placeholder="Nhập từ tiếng Anh…"
          ref={input}
          value={query}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              matches.length &&
              !e.nativeEvent.isComposing
            )
              navigate("/word/" + matches[0].id + location.search, {
                state: wordState(matches[0].id),
                replace: location.pathname === "/word/" + matches[0].id,
              });
          }}
        />
        <kbd>Ctrl K</kbd>
      </div>
      {q && (
        <div className="matches">
          {matches.length ? (
            matches.map((r) => (
              <Link
                key={r.id}
                state={wordState(r.id)}
                to={"/word/" + r.id + location.search}
              >
                <b lang="en">{r.text}</b> <small>{r.us}</small>
                <span>
                  {r.meaning} <small>{posLabel(r.pos)}</small>
                </span>
              </Link>
            ))
          ) : (
            <p role="status">Không có từ nào bắt đầu bằng “{query.trim()}”.</p>
          )}
        </div>
      )}
    </div>
  );
}
function App() {
  const location = useLocation();
  const { pathname, key, state } = location;
  const action = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const background =
    pathname.startsWith("/word/") &&
    ["/", "/me", "/library", "/review"].includes(state?.from)
      ? state.from
      : null;
  const dictionary = pathname === "/dictionary";
  const lookup = dictionary || pathname.startsWith("/word/");
  const study =
    lookup || ["/", "/me", "/review", "/library"].includes(pathname);
  useLayoutEffect(() => {
    const saved = positions.current;
    if (action === "POP" && saved.has(key)) window.scrollTo(0, saved.get(key)!);
    else if (!dictionary || !location.search) window.scrollTo(0, 0);
    function remember() {
      saved.set(key, window.scrollY);
    }
    window.addEventListener("scroll", remember);
    return () => window.removeEventListener("scroll", remember);
  }, [key, action, dictionary, location.search]);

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
  const toggle = () => {
    report("");
    (uid ? logout() : login()).catch((e) =>
      report("Lỗi xác thực Google · " + e.code),
    );
  };
  return (
    <>
      <header className="siteBar">
        <Link className="brand" to="/">
          <img src="/logo.svg" alt="Vocab Learn" width="1199" height="220" />
        </Link>
        <nav aria-label="Điều hướng chính">
          {pages.map(({ path, Icon, label }) => (
            <Link
              key={path}
              to={path}
              aria-current={
                (path === "/dictionary" ? lookup : pathname === path)
                  ? "page"
                  : undefined
              }
            >
              <Icon size={19} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
        <Link
          className="account"
          to="/me"
          aria-current={pathname === "/me" ? "page" : undefined}
        >
          <CircleUserRound size={18} aria-hidden="true" />
          Tài khoản
        </Link>
      </header>
      <main className={study ? "study" : undefined}>
        {pending && <p>Đang chờ đồng bộ…</p>}
        {error &&
          (rows.length ? (
            <p role="alert">{error}</p>
          ) : (
            <Notice pose="hien-flustered" error>
              {error}
            </Notice>
          ))}
        {book.error && <p role="alert">{book.error}</p>}
        {dictionary ? (
          <div className="lookupHero">
            <img src="/characters/pet/happy.webp" alt="" />
            <div>
              <h1>
                Tra từ <em>tiếng Anh</em>
              </h1>
              <Search rows={rows} />
            </div>
          </div>
        ) : (
          study && pathname !== "/me" && <Search rows={rows} />
        )}
        {!rows.length && !error && (
          <Notice pose="pet-sleepy">Đang tải từ điển…</Notice>
        )}
        {!!rows.length && (
          <Suspense fallback={<Notice pose="pet-sleepy">Đang tải…</Notice>}>
            {/* Keep the lesson or library mounted while a word is open. */}
            <Activity mode={background ? "hidden" : "visible"}>
              <Routes location={background ?? location}>
                <Route path="/word/:id" element={null} />
                <Route
                  path="/"
                  element={<Home rows={rows} book={book} uid={uid} />}
                />
                <Route
                  path="/me"
                  element={
                    <Me rows={rows} book={book} uid={uid} toggle={toggle} />
                  }
                />
                <Route path="/dictionary" element={<WordList rows={rows} />} />
                <Route path="/library" element={<Library rows={rows} />} />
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
                      <div className="reviewStart">
                        <img src="/poses/linh-grin.webp" alt="" />
                        <div>
                          <h1>Ôn tập</h1>
                          <p>
                            {configured
                              ? "Gõ lại 10 từ theo nghĩa tiếng Việt. Đăng nhập để lưu tiến độ và ôn đúng lịch."
                              : "Cần cấu hình Firebase để đăng nhập và ôn thử."}
                          </p>
                          <button
                            className="account"
                            disabled={!configured}
                            onClick={toggle}
                          >
                            <LogIn size={17} />
                            Đăng nhập Google
                          </button>
                          <Link to="/games">
                            Chơi thử không cần đăng nhập{" "}
                            <ArrowUpRight size={18} />
                          </Link>
                        </div>
                      </div>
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
                <Route
                  path="/games"
                  element={<Games rows={rows} book={book} />}
                />
                <Route
                  path="*"
                  element={
                    <div className="notFound">
                      <img src="/characters/pet/surprised.webp" alt="" />
                      <h1>Không có trang này</h1>
                      <Link to="/">Về trang chủ</Link>
                    </div>
                  }
                />
              </Routes>
            </Activity>
            {pathname.startsWith("/word/") && (
              <Routes>
                {" "}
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
              </Routes>
            )}
          </Suspense>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);

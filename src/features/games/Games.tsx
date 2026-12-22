import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Dices,
  LockKeyhole,
  Trophy,
  CalendarCheck,
  Flame,
  Music,
  Volume2,
} from "lucide-react";
import { batch, type Entry, type Row } from "../../data/load";
import { json, loadEpisode, type Content } from "../episode/content";
import { unlocked, type Listing } from "../episode/engine";
import type { Book } from "../episode/storage";
import { deal, playable, speak, points, pickGame, type Card } from "./game";
import { Reaction, type Face } from "./reaction";
import { bestOf, bests, record } from "./best";
import { finale, fresh } from "./fx/fx";
import { perform, silence, silent, type Song } from "./fx/music";
import { audio, mute, muted, play } from "./fx/sound";
import { daily, goal, pass, todays } from "./daily";
import { groupNames, modes, type Mode } from "./modes";
import { examples, marks, remember, widen } from "./words";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/900.css";
import "./games.css";
import "./more.css";
import "./arcade.css";
import "./grammar.css";
import "./scenes.css";
import "./fx.css";
import "./run.css";
const passed = (missed: number, total: number) =>
  total > 0 && (total - missed) / total >= goal;
let lastRandom: string | undefined;
let lastWords: string[] = [];
function Replay({
  renew,
  ...props
}: Omit<Parameters<typeof Play>[0], "restart"> & { renew: () => void }) {
  const [round, next] = useState(0);
  return (
    <Play
      {...props}
      key={round}
      restart={() => {
        renew();
        next(round + 1);
      }}
    />
  );
}
function Play({
  mode,
  pool,
  back,
  bestIds,
  restart,
  random,
  today,
}: {
  today: boolean;
  restart: () => void;
  random: () => void;
  mode: Mode;
  pool: Card[];
  back: string;
  bestIds: string[];
}) {
  const [cards] = useState(
    () => mode.draw?.(pool) ?? deal(pool, mode.size, lastWords),
  );
  useEffect(() => {
    fresh();
    lastWords = cards.map((c) => c.id);
  }, [cards]);
  const [result, end] = useState<{
    missed: Card[];
    moves?: number;
    played: Card[];
    score: number;
    best: ReturnType<typeof record>;
  }>();
  const Game = mode.Game;
  const [face, react] = useState<Face>("neutral");
  if (!result)
    return (
      <div className="playLayout">
        <div className="playIntro">
          <h1>{mode.name}</h1>
          <p>{mode.tip}</p>
          <picture>
            <img
              alt=""
              src={"/characters/" + mode.pic + "/" + face + ".webp"}
            />
          </picture>
          <img
            className="gameIcon"
            src={"/games/" + mode.id + ".webp"}
            alt=""
          />
        </div>
        <div className="playBoard">
          <Reaction.Provider value={react}>
            <Game
              cards={cards}
              pool={pool}
              finish={(
                missed,
                moves,
                played = cards,
                score = points(played.length, missed.length),
              ) => {
                window.scrollTo(0, 0);
                if (
                  today &&
                  played.length >= mode.size &&
                  passed(missed.length, played.length)
                )
                  pass();
                remember(played, missed);
                const best = record(
                  bestIds,
                  moves ?? score,
                  moves !== undefined,
                );
                finale(
                  // Finding every pair is a win, however many turns it took.
                  moves ? 1 : 1 - missed.length / (played.length || 1),
                  best.fresh,
                );
                end({ missed, moves, played, score, best });
              }}
            />
          </Reaction.Provider>
        </div>
      </div>
    );
  const { moves, missed, best, played, score } = result;
  const unit = moves ? " lượt lật" : " điểm";
  const right = played.length - missed.length;
  return (
    <div className="playLayout">
      <div className="playIntro">
        <h1>{moves ? moves + " lượt lật" : score + " điểm"}</h1>
        <p>{mode.name}</p>
        <picture>
          <img
            alt=""
            src={
              "/characters/" +
              mode.pic +
              (missed.length ? "/neutral.webp" : "/happy.webp")
            }
          />
        </picture>
      </div>
      <div className="playBoard">
        <p className="summary">
          {moves
            ? "Đã ghép đủ " + played.length + " cặp. Càng ít lượt càng tốt."
            : missed.length
              ? right + " / " + played.length + " đúng ngay từ đầu."
              : !played.length
                ? "Lượt này chưa trả lời từ nào."
                : "Đúng hết " + played.length + " / " + played.length + "!"}
        </p>
        {today && (
          <p className="best">
            <CalendarCheck size={20} aria-hidden="true" />
            {played.length >= mode.size && passed(missed.length, played.length)
              ? "Xong thử thách hôm nay! Chuỗi " + daily().streak + " ngày."
              : "Thử thách hôm nay cần đúng " +
                goal * 100 +
                "% trong ít nhất " +
                mode.size +
                " câu. Chơi lại nhé!"}
          </p>
        )}
        {(best.fresh || best.old !== undefined) && (
          <p className={"best" + (best.fresh ? " fresh" : "")}>
            <Trophy size={20} aria-hidden="true" />
            {best.fresh ? "Kỷ lục mới!" : "Kỷ lục: " + best.old + unit}
          </p>
        )}
        {[...missed, ...played.filter((c) => !missed.includes(c))].map((c) => (
          <div key={c.id} className="recap">
            <button
              aria-label={"Nghe " + c.text}
              disabled={!window.speechSynthesis}
              onClick={() => speak(c.text)}
            >
              <Volume2 size={20} />
            </button>
            <div>
              <strong lang="en">{c.text}</strong>
              <span>{c.meaning}</span>
            </div>
            {missed.includes(c) && <b>Ôn thêm</b>}
          </div>
        ))}
        <div className="turnEnd">
          <button className="action" onClick={restart}>
            Chơi lại
          </button>
          <button className="another" onClick={random}>
            <Dices size={20} aria-hidden="true" />
            Trò ngẫu nhiên
          </button>
          <Link className="change" to={back}>
            Đổi trò
          </Link>
        </div>
      </div>
    </div>
  );
}
/** Games that keep their own beat or hide sounds have no music over them. */
const songFor = ({ id, group }: Mode): Song | undefined =>
  id === "beat" || id === "noise"
    ? undefined
    : ["reflex", "speed", "duel"].includes(group)
      ? "quick"
      : "calm";
const shelves = Object.entries(groupNames);
export default function Games({ rows, book }: { rows: Row[]; book: Book }) {
  const [query] = useSearchParams();
  const go = useNavigate();
  const [list, setList] = useState<Listing[]>([]);
  const [data, setData] = useState<Content>();
  const [error, fail] = useState(false);
  const [hushed, hush] = useState(muted);
  const [quiet, still] = useState(silent);
  const id = query.get("episode") ?? list[0]?.id;
  const wish = query.get("game");
  const mode = modes.find((m) => m.id === wish);
  // Old links and bookmarks lead to the game that took this one in.
  const heir = !mode && modes.find((m) => wish && m.was?.includes(wish));
  const [round, renew] = useState(0);
  const [entries, extend] = useState<Entry[]>();
  const open = book.runs && unlocked(list, book.runs, id);
  useEffect(() => {
    json<Listing[]>("index")
      .then(setList)
      .catch(() => fail(true));
  }, []);
  useEffect(() => {
    let alive = true;
    if (open)
      loadEpisode(id, rows)
        .then((d) => {
          if (alive) setData(d);
        })
        .catch(() => {
          if (alive) fail(true);
        });
    return () => {
      alive = false;
    };
  }, [open, id, rows]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [mode, id]);
  const song = quiet || !open ? undefined : mode && songFor(mode);
  useEffect(() => (song ? perform(song) : undefined), [song]);
  const back = "/games?episode=" + id;
  const kept = (m: Mode) =>
    [m.id, ...((!m.moves && m.was) || [])].map((game) => id + ":" + game);
  const best = bests();
  const { history } = book;
  const source = useMemo(() => {
    if (!open || data?.e.id !== id) return null;
    const words = playable(data.e, data.dict, history);
    const lines = examples(entries ?? []);
    const cues = new Map(lines.map((l) => [l.text, l.cue]));
    return {
      e: data.e,
      rows,
      words,
      lines,
      // A new round looks again at how the words went.
      wide: widen(rows, words, history, round >= 0 ? marks() : {}).map((c) => ({
        ...c,
        cue: cues.get(c.text),
      })),
    };
  }, [open, data, id, history, rows, entries, round]);
  const front = source?.wide.find((c) => c.tier === "new");
  const level = rows.find((r) => r.id === front?.id)?.batch;
  useEffect(() => {
    if (level === undefined) return;
    let alive = true;
    const last = Math.max(...rows.map((r) => r.batch));
    // Sentences around the player's level; without them games use the episode.
    Promise.all(
      [level - 1, level, level + 1, level + 2]
        .filter((n) => n >= 0 && n <= last)
        .map(batch),
    )
      .then((all) => {
        if (alive) extend(all.flat());
      })
      .catch(() => {
        if (alive) extend([]);
      });
    return () => {
      alive = false;
    };
  }, [level, rows]);
  function poolFor(m?: Mode): Card[] | null {
    return source && (m?.pool?.(source) ?? source.words);
  }
  const pool = poolFor(mode);
  const ready = modes.filter((m) => (poolFor(m)?.length ?? 0) >= m.size);
  const today = todays(ready.filter((m) => !m.moves).map((m) => m.id));
  const todaysGame = modes.find((m) => m.id === today);
  const { done, streak } = daily();
  function random() {
    lastRandom = pickGame(
      ready.map((m) => m.id),
      mode?.id ?? lastRandom,
    );
    if (lastRandom) go(back + "&game=" + lastRandom);
  }
  if (heir) return <Navigate replace to={back + "&game=" + heir.id} />;
  return (
    <section
      className="arcade"
      onClickCapture={(e) => {
        audio();
        if ((e.target as Element).closest("button, a")) play("tap");
      }}
      onKeyDownCapture={() => audio()}
    >
      {mode && (
        <nav>
          <Link to={mode && open ? back : "/episodes"}>
            <ArrowLeft />
            {mode && open ? "Đổi trò" : "Tập học"}
          </Link>
          <div className="sounds">
            <button
              aria-label="Nhạc nền"
              title="Nhạc nền"
              aria-pressed={!quiet}
              onClick={() => {
                silence(!quiet);
                still(!quiet);
              }}
            >
              <Music />
            </button>
            <button
              aria-label="Tiếng hiệu ứng"
              title="Tiếng hiệu ứng"
              aria-pressed={!hushed}
              onClick={() => {
                mute(!hushed);
                hush(!hushed);
                play("right");
              }}
            >
              <Volume2 />
            </button>
          </div>
          <Link to="/">Vocab Learn</Link>
        </nav>
      )}
      {error ? (
        <p>Không tải được từ. Kiểm tra mạng rồi tải lại nhé.</p>
      ) : !list.length || !book.runs ? (
        <p>Đang tải…</p>
      ) : !open ? (
        <Link to="/games">Tập chưa mở. Quay lại chọn tập.</Link>
      ) : !pool || (mode && !entries) ? (
        <p>Đang chuẩn bị từ…</p>
      ) : pool.length < (mode?.size ?? 6) ? (
        <p>Tập này chưa đủ từ để chơi.</p>
      ) : mode ? (
        <Replay
          key={id + mode.id}
          renew={() => renew(round + 1)}
          mode={mode}
          pool={pool}
          back={back}
          random={random}
          today={mode.id === today}
          bestIds={kept(mode)}
        />
      ) : (
        <>
          <h1>Phòng chơi</h1>
          <div className="sources">
            {list.map((item) =>
              unlocked(list, book.runs!, item.id) ? (
                <Link
                  key={item.id}
                  aria-current={item.id === id ? "page" : undefined}
                  to={"?episode=" + item.id}
                >
                  Tập {item.number}
                </Link>
              ) : (
                <span key={item.id}>
                  <LockKeyhole size={15} /> Tập {item.number}
                </span>
              ),
            )}
          </div>
          <p>
            {data?.e.title.vi} · {source?.wide.length} từ đang mở, chơi giỏi sẽ
            mở thêm
          </p>
          {todaysGame && (
            <Link
              className="randomGame daily"
              to={back + "&game=" + todaysGame.id}
            >
              <img className="gameIcon" src="/games/daily.webp" alt="" />
              <span>
                <strong>Thử thách hôm nay: {todaysGame.name}</strong>
                {done
                  ? "Đã xong. Mai có trò mới, nhớ quay lại giữ chuỗi."
                  : "Đúng từ " + goal * 100 + "% là qua. Mỗi ngày một trò."}
              </span>
              {streak > 0 && (
                <b>
                  <Flame size={18} aria-hidden="true" />
                  {streak} ngày
                </b>
              )}
              {done ? <CalendarCheck /> : <ArrowUpRight aria-hidden="true" />}
            </Link>
          )}
          <button className="randomGame" onClick={random}>
            <img className="gameIcon" src="/games/random.webp" alt="" />
            <span>
              <strong>Chơi ngẫu nhiên</strong>
              Không biết chọn gì? Để xúc xắc chọn giúp một trò.
            </span>
            <ArrowUpRight aria-hidden="true" />
          </button>
          <div className="jumps">
            {shelves.map(([group, name]) => (
              <button
                key={group}
                onClick={() =>
                  document.getElementById(group)?.scrollIntoView({
                    behavior: matchMedia("(prefers-reduced-motion: reduce)")
                      .matches
                      ? "auto"
                      : "smooth",
                  })
                }
              >
                {name}
              </button>
            ))}
          </div>
          {shelves.map(([group, name]) => (
            <section key={group} className="shelf">
              <h2 id={group}>{name}</h2>
              {modes
                .filter((m) => m.group === group)
                .map((m) => (
                  <Link key={m.id} className="mode" to={back + "&game=" + m.id}>
                    <img src={"/games/" + m.id + ".webp"} alt="" />
                    <div>
                      <b>{m.label}</b>
                      {bestOf(kept(m), best) !== undefined && (
                        <small className="record">
                          <Trophy size={14} aria-hidden="true" />
                          {bestOf(kept(m), best)}
                          {m.id === "memory" ? " lượt" : " điểm"}
                        </small>
                      )}
                      <h2>{m.name}</h2>
                      {m.tip}
                    </div>
                    <ArrowUpRight />
                  </Link>
                ))}
            </section>
          ))}
          <p className="message">
            Chơi tự do, không đổi lịch ôn. Hoàn thành phần bắt buộc để mở tập
            tiếp theo.
          </p>
        </>
      )}
    </section>
  );
}

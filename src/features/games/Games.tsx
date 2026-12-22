import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Dices,
  LockKeyhole,
  Trophy,
  Volume2,
} from "lucide-react";
import type { Row } from "../../data/load";
import { json, loadEpisode, type Content } from "../episode/content";
import { unlocked, type Listing } from "../episode/engine";
import type { Book } from "../episode/storage";
import {
  dialogueCards,
  deal,
  playable,
  speak,
  points,
  pickGame,
  type Card,
} from "./game";
import { Reaction, type Face } from "./reaction";
import Hunt from "./hunt/Hunt";
import Verdict from "./verdict/Verdict";
import Sentence from "./sentence/Sentence";
import { dialogue } from "./sentence/deal";
import { size } from "./hunt/deal";
import Cloze from "./cloze/Cloze";
import Catch from "./catch/Catch";
import Memory from "./memory/Memory";
import Listen from "./listen/Listen";
import Spell from "./spell/Spell";
import Fly from "./fly/Fly";
import Rain from "./rain/Rain";
import Room from "./room/Room";
import { roomCards } from "./room/objects";
import { bests, record } from "./best";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/900.css";
import "./games.css";
const modes = [
  {
    id: "cloze",
    name: "Hồi tưởng",
    pic: "phuc",
    size: 5,
    label: "5 câu",
    tip: "Nghe lại lời thoại, gõ từ còn thiếu trước khi hết giờ.",
    Game: Cloze,
  },
  {
    id: "fly",
    name: "Nghe bắt từ",
    pic: "hien",
    size: 5,
    label: "5 lượt",
    tip: "Nghe câu thoại, bắt đúng từ trước khi thẻ bay mất.",
    Game: Fly,
  },
  {
    id: "rain",
    name: "Mưa chữ",
    pic: "pet",
    size: 8,
    label: "8 từ",
    tip: "Nghĩa rơi xuống, gõ từ tiếng Anh trước khi chạm đáy.",
    Game: Rain,
  },
  {
    id: "sentence",
    name: "Ráp câu thoại",
    pic: "linh",
    size: 4,
    label: "4 câu",
    tip: "Ghép các từ theo đúng thứ tự trong lời thoại gốc.",
    Game: Sentence,
  },
  {
    id: "room",
    name: "Truy tìm",
    pic: "linh",
    size: 6,
    label: "6 đồ vật",
    tip: "Nghe câu hỏi, tìm đúng đồ vật trong căn phòng bừa bộn.",
    Game: Room,
  },
  {
    id: "catch",
    name: "Mực hứng từ",
    pic: "pet",
    size: 6,
    label: "6 lượt",
    tip: "Chọn từ đúng trước khi rơi xuống vạch vàng.",
    Game: Catch,
  },
  {
    id: "memory",
    name: "Lật cặp",
    pic: "linh",
    size: 4,
    label: "4 cặp",
    tip: "Lật hai thẻ để ghép từ với nghĩa tiếng Việt.",
    Game: Memory,
  },
  {
    id: "spell",
    name: "Xếp chữ",
    pic: "giap",
    size: 5,
    label: "5 từ",
    tip: "Ghép chữ thành từ. Bí thì nghe hoặc mở gợi ý.",
    Game: Spell,
  },
  {
    id: "listen",
    name: "Bắt sóng",
    pic: "hien",
    size: 6,
    label: "6 lượt",
    tip: "Nghe từ tiếng Anh rồi chọn nghĩa. Có thể nghe chậm.",
    Game: Listen,
  },
  {
    id: "verdict",
    name: "Đúng hay sai",
    pic: "phuc",
    size: 8,
    label: "8 lượt",
    tip: "Kiểm tra xem từ và nghĩa có khớp nhau không.",
    Game: Verdict,
  },
  {
    id: "hunt",
    name: "Săn chữ",
    pic: "hien",
    size: 5,
    label: "5 từ",
    tip: "Tìm từ ẩn trong bảng chữ cái qua nghĩa tiếng Việt.",
    Game: Hunt,
  },
];
type Mode = (typeof modes)[number];
let lastRandom: string | undefined;
function Replay(props: Omit<Parameters<typeof Play>[0], "restart">) {
  const [round, next] = useState(0);
  return <Play {...props} key={round} restart={() => next(round + 1)} />;
}
function Play({
  mode,
  pool,
  back,
  bestId,
  restart,
  random,
}: {
  restart: () => void;
  random: () => void;
  mode: Mode;
  pool: Card[];
  back: string;
  bestId: string;
}) {
  const [cards] = useState(() => deal(pool, mode.size));
  const [result, end] = useState<{
    missed: Card[];
    moves?: number;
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
              finish={(missed, moves) => {
                window.scrollTo(0, 0);
                end({
                  missed,
                  moves,
                  best: record(
                    bestId,
                    moves ?? points(cards.length, missed.length),
                    moves !== undefined,
                  ),
                });
              }}
            />
          </Reaction.Provider>
        </div>
      </div>
    );
  const { moves, missed, best } = result;
  const unit = moves ? " lượt lật" : " điểm";
  const right = cards.length - missed.length;
  return (
    <div className="playLayout">
      <div className="playIntro">
        <h1>
          {moves
            ? moves + " lượt lật"
            : points(cards.length, missed.length) + " điểm"}
        </h1>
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
            ? "Đã ghép đủ " + cards.length + " cặp. Càng ít lượt càng tốt."
            : missed.length
              ? right + " / " + cards.length + " đúng ngay từ đầu."
              : "Đúng hết " + cards.length + " / " + cards.length + "!"}
        </p>
        {(best.fresh || best.old !== undefined) && (
          <p className="best">
            <Trophy size={20} aria-hidden="true" />
            {best.fresh ? "Kỷ lục mới!" : "Kỷ lục: " + best.old + unit}
          </p>
        )}
        {[...missed, ...cards.filter((c) => !missed.includes(c))].map((c) => (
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
export default function Games({ rows, book }: { rows: Row[]; book: Book }) {
  const [query] = useSearchParams();
  const go = useNavigate();
  const [list, setList] = useState<Listing[]>([]);
  const [data, setData] = useState<Content>();
  const [error, fail] = useState(false);
  const id = query.get("episode") ?? list[0]?.id;
  const mode = modes.find((m) => m.id === query.get("game"));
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
  const back = "/games?episode=" + id;
  const best = bests();
  const eligibleCards =
    open && data?.e.id === id
      ? playable(data.e, data.dict, book.history)
      : null;
  function poolFor(m?: Mode): Card[] | null {
    if (!eligibleCards || !data) return null;
    if (m?.id === "room") return roomCards(rows);
    if (m?.id === "hunt")
      return eligibleCards.filter(
        (c) => c.text.length >= 3 && c.text.length <= size,
      );
    if (m && ["cloze", "sentence", "fly"].includes(m.id)) {
      const lines = dialogueCards(data.e, eligibleCards);
      if (m.id !== "sentence") return lines;
      return lines.filter((c) => {
        const count = dialogue(c).split(/\s+/).length;
        return count >= 3 && count <= 10;
      });
    }
    return eligibleCards;
  }
  const pool = poolFor(mode);
  function random() {
    const ready = modes.filter((m) => (poolFor(m)?.length ?? 0) >= m.size);
    lastRandom = pickGame(
      ready.map((m) => m.id),
      mode?.id ?? lastRandom,
    );
    if (lastRandom) go(back + "&game=" + lastRandom);
  }
  return (
    <section className="arcade">
      {mode && (
        <nav>
          <Link to={mode && open ? back : "/episodes"}>
            <ArrowLeft />
            {mode && open ? "Đổi trò" : "Tập học"}
          </Link>
          <Link to="/">Vocab Learn</Link>
        </nav>
      )}
      {error ? (
        <p>Không tải được từ. Kiểm tra mạng rồi tải lại nhé.</p>
      ) : !list.length || !book.runs ? (
        <p>Đang tải…</p>
      ) : !open ? (
        <Link to="/games">Tập chưa mở. Quay lại chọn tập.</Link>
      ) : !pool ? (
        <p>Đang chuẩn bị từ…</p>
      ) : pool.length < (mode?.size ?? 6) ? (
        <p>Tập này chưa đủ từ để chơi.</p>
      ) : mode ? (
        <Replay
          key={id + mode.id}
          mode={mode}
          pool={pool}
          back={back}
          random={random}
          bestId={id + ":" + mode.id}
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
            {data?.e.title.vi} · {pool.length} từ
          </p>
          <button className="randomGame" onClick={random}>
            <img className="gameIcon" src="/games/random.webp" alt="" />
            <span>
              <strong>Chơi ngẫu nhiên</strong>
              Không biết chọn gì? Để xúc xắc chọn giúp một trò.
            </span>
            <ArrowUpRight aria-hidden="true" />
          </button>
          {modes.map((m) => (
            <Link key={m.id} className="mode" to={back + "&game=" + m.id}>
              <img src={"/characters/" + m.pic + "/happy.webp"} alt="" />
              <div>
                <b>{m.label}</b>
                {best[id + ":" + m.id] !== undefined && (
                  <small className="record">
                    <Trophy size={14} aria-hidden="true" />
                    {best[id + ":" + m.id]}
                    {m.id === "memory" ? " lượt" : " điểm"}
                  </small>
                )}
                <h2>{m.name}</h2>
                {m.tip}
              </div>
              <img
                className="gameIcon"
                src={"/games/" + m.id + ".webp"}
                alt=""
              />
            </Link>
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

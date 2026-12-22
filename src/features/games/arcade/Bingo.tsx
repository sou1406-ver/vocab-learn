import { bad, good } from "../fx/fx";
import { play } from "../fx/sound";
import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { ClockButtons } from "../clock";
import { shuffle, speak, type Card, type RoundProps } from "../game";
import { audible } from "../ear/sound";
import { useReaction } from "../reaction";
import { Fuse, useArcade, Veil } from "./arcade";
import { line } from "./lines";
/** How often the rival finds the word that was called. */
const skill = 0.62;
export default function Bingo({ cards, finish }: RoundProps) {
  const arcade = useArcade();
  const { clock, started } = arcade;
  const [calls] = useState(() => shuffle(cards));
  const [rival] = useState(() => shuffle(cards));
  const [index, next] = useState(0);
  const [mine, mark] = useState<Card[]>([]);
  const [theirs, score] = useState<Card[]>([]);
  const [picked, pick] = useState<Card | "none">();
  const call = calls[index];
  const row = line((i) => mine.includes(cards[i]));
  const lost = !row && !!line((i) => theirs.includes(rival[i]));
  const over = !!picked && (!!row || lost || index + 1 === calls.length);
  useReaction(
    over
      ? row
        ? "happy"
        : "annoyed"
      : picked
        ? picked === call
          ? "happy"
          : "surprised"
        : "neutral",
  );
  useEffect(() => {
    if (over) play(row ? "record" : "end");
  }, [over]);
  useEffect(() => {
    if (started) speak(call.text);
    return () => window.speechSynthesis?.cancel();
  }, [started, call.text]);
  useEffect(() => {
    if (!picked || over || clock.paused) return;
    const id = setTimeout(() => {
      pick(undefined);
      next(index + 1);
    }, 1300);
    return () => clearTimeout(id);
  }, [picked, over, clock.paused, index]);
  function answer(card: Card | "none") {
    if (picked) return;
    pick(card);
    if (card === call) {
      mark([...mine, call]);
      play("thud");
      good(document.activeElement);
    } else bad();
    if (Math.random() < skill) score([...theirs, call]);
  }
  return (
    <>
      <div className="gameHud">
        <strong>Lượt gọi {index + 1}</strong>
        <ClockButtons
          clock={clock}
          label="8 giây"
          disabled={!started || over}
        />
      </div>
      {!picked && (
        <Fuse
          key={index}
          clock={clock}
          seconds={8}
          end={() => answer("none")}
        />
      )}
      <div className="bingo">
        <div className="tiles" lang="en">
          {cards.map((c, i) => (
            <button
              key={c.id}
              disabled={!!picked || clock.paused || mine.includes(c)}
              className={
                row?.includes(i)
                  ? "line"
                  : mine.includes(c)
                    ? "right"
                    : picked && c === call
                      ? "late"
                      : picked === c
                        ? "wrong"
                        : ""
              }
              onClick={() => answer(c)}
            >
              {c.text}
            </button>
          ))}
          {!over && <Veil arcade={arcade} />}
        </div>
        <div className="rival">
          <img
            src={"/characters/phuc/" + (lost ? "happy" : "neutral") + ".webp"}
            alt=""
          />
          <b>Phúc</b>
          <div aria-label={"Phúc đã đánh dấu " + theirs.length + " ô"}>
            {rival.map((c) => (
              <i key={c.id} className={theirs.includes(c) ? "on" : ""} />
            ))}
          </div>
        </div>
      </div>
      {over ? (
        <div className="turnEnd">
          <div className={"turnResult " + (row ? "won" : "lost")} role="status">
            <strong>
              {row
                ? "✓ Bingo! Bạn đủ hàng trước."
                : lost
                  ? "✕ Phúc đủ hàng trước rồi."
                  : "✕ Hết từ mà chưa ai đủ hàng."}
            </strong>
          </div>
          <button
            className="action"
            autoFocus
            onClick={() =>
              finish(
                (row ? calls.slice(0, index + 1) : cards).filter(
                  (c) => !mine.includes(c),
                ),
              )
            }
          >
            Xem kết quả
          </button>
        </div>
      ) : (
        <>
          <div className="helpers">
            <button
              disabled={!started || !audible()}
              onClick={() => speak(call.text)}
            >
              <Volume2 />
              Nghe lại
            </button>
            <button
              disabled={!started || !!picked}
              onClick={() => answer("none")}
            >
              Không tìm ra
            </button>
          </div>
          <p className="message" role="status">
            {picked
              ? call.text + " · " + call.meaning
              : audible()
                ? "Nghe từ, chạm đúng ô. Đủ một hàng ngang, dọc hoặc chéo là thắng."
                : "Máy không phát được giọng đọc. Từ cần tìm: “" +
                  call.meaning +
                  "”."}
          </p>
        </>
      )}
    </>
  );
}

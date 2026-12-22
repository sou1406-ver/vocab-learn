import { good, slip } from "../fx/fx";
import { useState } from "react";
import { ClockButtons } from "../clock";
import { foreign, type Card, type RoundProps } from "../game";
import { groupOf, extras } from "../bank/groups";
import { useReaction } from "../reaction";
import { Fuse, useArcade, Veil } from "./arcade";
export default function Sprint({ cards, finish }: RoundProps) {
  const arcade = useArcade();
  const { clock, started } = arcade;
  const [topic] = useState(() => groupOf(cards[0].text));
  const [found, add] = useState<string[]>([]);
  const [value, set] = useState("");
  const [note, say] = useState("Gõ một từ rồi nhấn Enter.");
  const [done, end] = useState(false);
  useReaction(done ? "happy" : "neutral");
  // Any other word of the topic stands in for one on the list.
  function result() {
    const untold = cards.filter((c) => !found.includes(c.text));
    const spare = found.length - (cards.length - untold.length);
    const missed: Card[] = untold.slice(spare);
    finish(missed);
  }
  return (
    <>
      <div className="gameHud">
        <strong>{found.length} từ</strong>
        <span>Mục tiêu {cards.length}</span>
        <ClockButtons
          clock={clock}
          label="30 giây"
          disabled={!started || done}
        />
      </div>
      {!done && <Fuse clock={clock} seconds={30} end={() => end(true)} />}
      <div className="topic">
        <small>Chủ đề</small>
        <h2>
          <span lang="en">{topic.text}</span> · {topic.meaning}
        </h2>
        <div className="gaps" lang="en">
          {found.map((w) => (
            <i key={w} className="fits">
              {w}
            </i>
          ))}
        </div>
        {!done && <Veil arcade={arcade} />}
      </div>
      {done ? (
        <button className="action" autoFocus onClick={result}>
          Xem kết quả
        </button>
      ) : (
        started && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const word = value.trim().toLowerCase();
              if (!word || clock.paused) return;
              set("");
              if (found.includes(word)) {
                slip();
                return say("“" + word + "” gõ rồi.");
              }
              if (
                !topic.words.some((w) => w.text === word) &&
                !extras(topic).includes(word)
              ) {
                slip();
                return say(
                  "“" + word + "” chưa có trong danh sách chủ đề này.",
                );
              }
              add([...found, word]);
              good(document.querySelector(".typeBox"));
              say("✓ " + word);
            }}
          >
            <input
              className="typeBox"
              lang="en"
              autoFocus
              aria-label="Gõ một từ thuộc chủ đề"
              placeholder="Gõ một từ…"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              value={value}
              onChange={(e) => set(e.target.value)}
            />
          </form>
        )
      )}
      <p className="message" role="status">
        {foreign(value)
          ? "Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ từ tiếng Anh nhé."
          : note}
      </p>
      {started && !done && (
        <button className="peek" onClick={() => end(true)}>
          Dừng ở đây
        </button>
      )}
    </>
  );
}

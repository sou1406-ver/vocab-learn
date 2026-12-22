import { burst } from "../fx/sparks";
import { bad, good, slip } from "../fx/fx";
import { play } from "../fx/sound";
import { useEffect, useRef, useState } from "react";
import { ClockButtons, useClock } from "../clock";
import { foreign, type RoundProps } from "../game";
import { useReaction } from "../reaction";
import { Dots, useKey } from "../Turn";
export default function Rain({ cards, finish }: RoundProps) {
  const clock = useClock(false);
  const { paused, slow } = clock;
  const [started, start] = useState(false);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [count, spawn] = useState(1);
  const [value, set] = useState("");
  const [last, say] = useState<{ right: boolean; text: string }>();
  const input = useRef<HTMLInputElement>(null);
  const falling = cards.slice(0, count).filter((c) => !(c.id in results));
  const score = Object.values(results).filter(Boolean).length;
  const done = Object.keys(results).length === cards.length;
  const empty = !falling.length;
  useReaction(!last ? "neutral" : last.right ? "happy" : "surprised");
  useEffect(() => {
    if (paused || count >= cards.length || (slow && !empty)) return;
    const id = setTimeout(() => spawn(count + 1), empty ? 300 : 3500);
    return () => clearTimeout(id);
  }, [paused, slow, count, empty, cards.length]);
  useKey((key) => {
    if (key === "Escape" && started && !done) clock.pause(!paused);
  });
  function settle(id: string, right: boolean) {
    const card = cards.find((c) => c.id === id)!;
    const drop = document.querySelector(`[data-id="${id}"]`);
    if (right) {
      play("zap");
      good(drop);
    } else {
      play("splash");
      burst(drop, 14, ["#76b9fb", "#fffaf0"]);
      bad();
    }
    setResults((prev) => (id in prev ? prev : { ...prev, [id]: right }));
    say({
      right,
      text: (right ? "✓ " : "✕ Rơi mất: ") + card.text + " · " + card.meaning,
    });
  }
  function type(text: string) {
    const typed = text.trim().toLowerCase();
    const hit = falling.find((c) => c.text.toLowerCase() === typed);
    set(hit ? "" : text);
    if (hit) settle(hit.id, true);
  }
  return (
    <div className="rainGame">
      <div className="gameHud">
        <strong>
          Từ {Object.keys(results).length} / {cards.length}
        </strong>
        <span>{score * 100} điểm</span>
        <ClockButtons
          clock={clock}
          label="13 giây"
          disabled={!started || done}
        />
      </div>
      <Dots marks={cards.map((c) => results[c.id])} />
      <div
        className={"rain" + (slow ? " landed" : "")}
        data-paused={paused}
        aria-label="Nghĩa đang rơi"
      >
        {started &&
          falling.map((c) => (
            <div
              key={c.id}
              data-id={c.id}
              style={{ left: 2 + (cards.indexOf(c) % 3) * 33 + "%" }}
              onAnimationEnd={() => settle(c.id, false)}
            >
              <b>{c.meaning}</b>
              <small>{c.text.length} chữ</small>
            </div>
          ))}
        {paused && !done && (
          <div className="veil">
            <button
              onClick={() => {
                start(true);
                play("go");
                clock.pause(false);
                input.current?.focus();
              }}
            >
              {started ? "Chơi tiếp" : "Bắt đầu"}
            </button>
          </div>
        )}
      </div>
      {done ? (
        <button
          className="action"
          autoFocus
          onClick={() => finish(cards.filter((c) => !results[c.id]))}
        >
          Xem kết quả
        </button>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!value.trim()) return;
            slip();
            say({
              right: false,
              text: "“" + value.trim() + "” chưa khớp nghĩa nào.",
            });
            set("");
          }}
        >
          <input
            ref={input}
            className="typeBox"
            lang="en"
            aria-label="Gõ từ tiếng Anh"
            placeholder="Gõ từ tiếng Anh…"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={value}
            onChange={(e) => type(e.target.value)}
          />
        </form>
      )}
      <p className="message" role="status">
        {foreign(value)
          ? "Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ từ tiếng Anh nhé."
          : (last?.text ?? "Gõ đúng từ là nghĩa biến mất, không cần Enter.")}
      </p>
      {slow && started && !done && !empty && (
        <button className="peek" onClick={() => settle(falling[0].id, false)}>
          Bỏ qua từ này
        </button>
      )}
    </div>
  );
}

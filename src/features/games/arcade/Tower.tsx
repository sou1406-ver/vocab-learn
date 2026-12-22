import { bad, good, slip } from "../fx/fx";
import { beam } from "../fx/sparks";
import { play } from "../fx/sound";
import { useEffect, useState } from "react";
import { ClockButtons } from "../clock";
import { foreign, type RoundProps } from "../game";
import { useReaction } from "../reaction";
import { Dots } from "../Turn";
import { useArcade, Veil } from "./arcade";
const size = 3;
export default function Tower({ cards, finish }: RoundProps) {
  const arcade = useArcade();
  const { clock, started } = arcade;
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [wave, march] = useState(0);
  const [value, set] = useState("");
  const [last, say] = useState<{ right: boolean; text: string }>();
  const alive = cards
    .slice(wave * size, (wave + 1) * size)
    .filter((c) => !(c.id in results));
  const waves = Math.ceil(cards.length / size);
  const done = Object.keys(results).length === cards.length;
  const clear = !alive.length && !done;
  useReaction(!last ? "neutral" : last.right ? "happy" : "surprised");
  useEffect(() => {
    if (!clear || clock.paused) return;
    const id = setTimeout(() => march(wave + 1), 1200);
    return () => clearTimeout(id);
  }, [clear, clock.paused, wave]);
  function settle(id: string, right: boolean) {
    const card = cards.find((c) => c.id === id)!;
    const monster = document.querySelector(`[data-id="${id}"] img`);
    if (right) {
      play("zap");
      play("boom");
      beam(document.querySelector(".typeBox"), monster);
      good(monster);
    } else {
      play("boom");
      bad();
    }
    setResults((prev) => (id in prev ? prev : { ...prev, [id]: right }));
    say({
      right,
      text:
        (right ? "✓ Hạ gục: " : "✕ Quái lọt vào thành: ") +
        card.text +
        " · " +
        card.meaning,
    });
  }
  function type(text: string) {
    const typed = text.trim().toLowerCase();
    const hit = alive.find((c) => c.text.toLowerCase() === typed);
    set(hit ? "" : text);
    if (hit) settle(hit.id, true);
  }
  return (
    <>
      <div className="gameHud">
        <strong>
          Đợt {Math.min(wave + 1, waves)} / {waves}
        </strong>
        <span>{Object.values(results).filter(Boolean).length * 100} điểm</span>
        <ClockButtons
          clock={clock}
          label="Quái chạy"
          disabled={!started || done}
        />
      </div>
      <Dots marks={cards.map((c) => results[c.id])} />
      <div
        className={"siege" + (clock.slow ? " landed" : "")}
        data-paused={clock.paused}
      >
        {started &&
          alive.map((c) => {
            const row = cards.indexOf(c) % size;
            return (
              <div
                key={c.id}
                data-id={c.id}
                style={{
                  top: 3 + row * 32 + "%",
                  animationDuration: 17 - wave * 2.5 + "s",
                  animationDelay: row * 1.6 + "s",
                }}
                onAnimationEnd={() => settle(c.id, false)}
              >
                <img src={"/games/monster-" + (row + 1) + ".webp"} alt="" />
                <span>
                  {c.meaning}
                  <small>
                    {c.text[0]}… · {c.text.length} chữ
                  </small>
                </span>
              </div>
            );
          })}
        {clear && <p>Đợt {wave + 2} đang tới!</p>}
        {!done && <Veil arcade={arcade} />}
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
        started && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!value.trim()) return;
              slip();
              say({
                right: false,
                text: "“" + value.trim() + "” chưa trúng con nào.",
              });
              set("");
            }}
          >
            <input
              className="typeBox"
              lang="en"
              autoFocus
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
        )
      )}
      <p className="message" role="status">
        {foreign(value)
          ? "Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ từ tiếng Anh nhé."
          : (last?.text ?? "Gõ đúng từ là bắn hạ quái, không cần Enter.")}
      </p>
      {clock.slow && started && alive.length > 0 && (
        <button className="peek" onClick={() => settle(alive[0].id, false)}>
          Bỏ qua con này
        </button>
      )}
    </>
  );
}

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Veil } from "../arcade/arcade";
import { play } from "../fx/sound";
import { middle } from "../fx/sparks";
import type { Card, RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { stream } from "../words";
import type { FieldState } from "./phaserField";
import { drop, refill, rule, wanted, wave } from "./rules";
type Point = NonNullable<ReturnType<typeof middle>>;
export default function Catch({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const [words] = useState(() => stream(pool));
  const [round, next] = useState(0);
  const [now, ask] = useState(() => rule(0, words));
  const [loaded, ready] = useState(false);
  const [failure, fail] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const air = useRef<Card[]>([]);
  const { arcade, hits, news, still } = run;
  const state: FieldState = {
    paused: still,
    slow: arcade.clock.slow,
    speed: Math.min(250, 105 + hits * 4),
    gap: Math.max(0.5, 1.15 - hits * 0.02),
    wave: round,
    mood: !news ? "neutral" : news.right ? "happy" : "surprised",
  };
  function caught(card: Card, at: Point) {
    if (still) return;
    if (!wanted(now, card)) {
      words.again(card);
      return run.miss(card);
    }
    play("eat");
    run.hit(card, at);
    if ((hits + 1) % wave === 0) {
      play("go");
      next(round + 1);
      ask(rule(round + 1, words, now));
    } else ask(refill(now, card, words, air.current));
  }
  function lost(card: Card) {
    if (still || !wanted(now, card)) return;
    run.miss(card, {
      free: true,
      text: "Rơi mất: " + card.text + " · " + card.meaning,
    });
  }
  function serve(list: Card[]) {
    air.current = list;
    return drop(now, pool, list);
  }
  const live = useRef({ state, caught, lost, serve });
  useLayoutEffect(() => {
    live.current = { state, caught, lost, serve };
  });
  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let closed = false;
    import("./phaserField")
      .then(({ mountField }) => {
        if (!closed && field.current)
          cleanup = mountField(
            field.current,
            () => live.current.state,
            (list) => live.current.serve(list),
            (card, at) => live.current.caught(card, at),
            (card) => live.current.lost(card),
            () => ready(true),
          );
      })
      .catch(() => {
        if (!closed) fail(true);
      });
    return () => {
      closed = true;
      cleanup?.();
    };
  }, []);
  return (
    <div className="runGame catchGame">
      <RunHud run={run} label="Mưa từ" />
      <div className="rule" key={round}>
        Hứng
        {"group" in now ? (
          <strong>{now.group.meaning}</strong>
        ) : (
          now.list.map((c) => <strong key={c.id}>{c.meaning}</strong>)
        )}
      </div>
      <div className="alley">
        <div className="field" ref={field} />
        {!loaded || failure ? (
          <div className="veil">
            {failure
              ? "Không tải được trò chơi. Kiểm tra mạng rồi thử lại."
              : "Đang chuẩn bị sân chơi…"}
          </div>
        ) : (
          !run.over && <Veil arcade={arcade} />
        )}
      </div>
      <News
        run={run}
        hint="Rê ngón tay, chuột hoặc phím mũi tên để lái Mực. Né từ sai."
      />
    </div>
  );
}

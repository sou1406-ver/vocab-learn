import { useEffect, useRef, useState } from "react";
import { ask, Prompt } from "../ask";
import { beam, burst } from "../fx/sparks";
import { play } from "../fx/sound";
import { shuffle, type Card, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { clash, decoys, stream } from "../words";
import { Veil } from "./arcade";
const lanes = 4;
type Ball = { key: number; card: Card; lane: number; seconds: number };
/** Balloons rise without end; only the question changes. */
export default function Balloon({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3, seconds: 90 });
  const { still, hits, arcade } = run;
  const { slow } = arcade.clock;
  const [words] = useState(() => stream(pool));
  const [question, turn] = useState(() => ask(words.next(), pool, true));
  const target = question.card;
  const [air, fly] = useState<Ball[]>([]);
  const made = useRef(0);
  const waited = useRef(0);
  const sling = useRef<HTMLImageElement>(null);
  const seconds = Math.max(4.6, 9.5 - hits * 0.16);
  useEffect(() => {
    if (still) return;
    const key = () => ++made.current;
    if (slow) {
      // Calm mode: four balloons hang still until the right one is hit.
      if (!air.some((b) => b.card === target))
        fly(
          shuffle([target, ...decoys(target, pool, lanes - 1)]).map(
            (card, lane) => ({ key: key(), card, lane, seconds: 0 }),
          ),
        );
      return;
    }
    const id = setTimeout(
      () => {
        if (air.length >= 8) return;
        const there = air.some((b) => b.card === target);
        const now = !there && (waited.current >= 2 || Math.random() < 0.5);
        waited.current = there || now ? 0 : waited.current + 1;
        const others = [target, ...air.map((b) => b.card)];
        const card = now
          ? target
          : decoys(target, pool, 9).find(
              (c) => !others.some((o) => clash(o, c)),
            );
        if (!card) return;
        const busy = air.slice(-(lanes - 2)).map((b) => b.lane);
        const lane = shuffle([0, 1, 2, 3].filter((l) => !busy.includes(l)))[0];
        fly([...air, { key: key(), card, lane, seconds }]);
      },
      air.length < 3 ? 260 : seconds * 105,
    );
    return () => clearTimeout(id);
  }, [air, still, slow, target, pool, seconds]);
  function ahead(left: Ball[]) {
    // Often ask for a word already on its way up, so nothing has to wait.
    const near = left.slice(-3).filter((b) => b.card !== target);
    const others = (c: Card) =>
      left.every((b) => b.card === c || !clash(b.card, c));
    const card =
      near.length && Math.random() < 0.45
        ? shuffle(near)[0].card
        : words.next((c) => c.id !== target.id && others(c));
    turn(ask(card, pool, !run.played.some((c) => c.id === card.id)));
  }
  function pop(ball: Ball, at: Element) {
    if (still) return;
    play("pop");
    beam(sling.current, at);
    burst(at, 16, ["#fffaf0", "#cd1238", "#ffda50"]);
    const left = air.filter((b) => b !== ball);
    fly(left);
    if (ball.card === target) {
      run.hit(target, at);
      ahead(left);
    } else {
      words.again(ball.card);
      run.miss(ball.card);
    }
  }
  function escape(ball: Ball) {
    const left = air.filter((b) => b !== ball);
    fly(left);
    if (ball.card !== target || still) return;
    words.again(target);
    run.miss(target, {
      text: "Bay mất: " + target.text + " · " + target.meaning,
    });
    ahead(left);
  }
  return (
    <div className="runGame">
      <RunHud run={run} label="Bóng bay" />
      <Prompt ask={question} on={arcade.started && !run.over} />
      <div className={"air" + (slow ? " landed" : "")} data-paused={still}>
        {air.map((b) => (
          <button
            key={b.key}
            lang="en"
            disabled={still}
            className={"tint" + (b.key % 4)}
            style={{
              left: b.lane * 25 + 0.5 + "%",
              animationDuration: b.seconds + "s",
            }}
            onPointerDown={(e) => pop(b, e.currentTarget)}
            onClick={(e) => {
              if (e.detail === 0) pop(b, e.currentTarget);
            }}
            onAnimationEnd={() => escape(b)}
          >
            {b.card.text}
          </button>
        ))}
        <img
          ref={sling}
          className="sling"
          src="/characters/pet/neutral.webp"
          alt=""
        />
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <News run={run} hint="Bắn quả bóng mang từ đúng. Bóng bay nhanh dần." />
    </div>
  );
}

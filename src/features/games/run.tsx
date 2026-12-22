import { useEffect, useRef, useState, type ReactNode } from "react";
import { Flag, Flame, Heart } from "lucide-react";
import { useArcade, type Arcade } from "./arcade/arcade";
import { ClockButtons } from "./clock";
import { bad, good, slip } from "./fx/fx";
import type { Target } from "./fx/sparks";
import type { Card, RoundProps } from "./game";
import { useReaction } from "./reaction";
import { useKey } from "./Turn";
type News = { right: boolean; text: string };
type Tally = {
  score: number;
  combo: number;
  hearts: number;
  hits: number;
  played: Card[];
  missed: Card[];
  news?: News;
};
const top = 5;
/** What each right answer is worth at this many in a row. */
export const times = (combo: number) =>
  Math.min(top, 1 + Math.floor(combo / 4));
const add = (list: Card[], card: Card) =>
  list.some((c) => c.id === card.id) ? list : [...list, card];
/**
 * One unbroken game: it goes on until the hearts or the seconds are gone.
 * Calm mode has neither, so the player ends it with the flag.
 */
export function useRun({
  finish,
  lives = 3,
  seconds,
}: Pick<RoundProps, "finish"> & { lives?: number; seconds?: number }) {
  const arcade = useArcade();
  const { paused, slow } = arcade.clock;
  const [tally, set] = useState<Tally>({
    score: 0,
    combo: 0,
    hearts: lives,
    hits: 0,
    played: [],
    missed: [],
  });
  const [left, tick] = useState(seconds ?? 0);
  const [ended, end] = useState<"now" | "lost">();
  const over =
    !!ended || (!slow && (tally.hearts <= 0 || (!!seconds && left <= 0)));
  const done = useRef(() => {});
  useEffect(() => {
    done.current = () => finish(tally.missed, tally.played, tally.score);
  });
  useEffect(() => {
    if (!over) return;
    const id = setTimeout(() => done.current(), ended === "now" ? 0 : 1100);
    return () => clearTimeout(id);
  }, [over, ended]);
  useEffect(() => {
    if (!seconds || paused || slow || over) return;
    const id = setInterval(() => tick((s) => s - 0.25), 250);
    return () => clearInterval(id);
  }, [seconds, paused, slow, over]);
  useReaction(
    !tally.news ? "neutral" : tally.news.right ? "happy" : "surprised",
  );
  useKey((key) => {
    if (key === "Escape" && arcade.started && !over)
      arcade.clock.pause(!paused);
  });
  return {
    ...tally,
    arcade,
    over,
    left,
    seconds,
    lives,
    /** Nothing may move or be answered. */
    still: paused || over,
    /** Adds seconds, or takes them away. */
    gain: (more: number) =>
      tick((s) => Math.max(0, Math.min(seconds!, s + more))),
    end: () => end("now"),
    lose: () => end("lost"),
    hit(card: Card, at?: Target, worth = 100) {
      good(at);
      set((t) => ({
        ...t,
        score: t.score + worth * times(t.combo),
        combo: t.combo + 1,
        hits: t.hits + 1,
        played: add(t.played, card),
        news: { right: true, text: card.text + " · " + card.meaning },
      }));
    },
    /** `free` keeps the heart; `text` replaces the word in the news. */
    miss(
      card: Card,
      { free = false, text }: { free?: boolean; text?: string } = {},
    ) {
      if (free) slip();
      else bad();
      set((t) => ({
        ...t,
        combo: 0,
        hearts: t.hearts - Number(!free),
        played: add(t.played, card),
        missed: add(t.missed, card),
        news: { right: false, text: text ?? card.text + " · " + card.meaning },
      }));
    },
    /** Points for play that no word stands behind. */
    bonus: (worth: number) =>
      set((t) => ({ ...t, score: t.score + worth * times(t.combo) })),
    tell: (text: string, right = true) =>
      set((t) => ({ ...t, news: { right, text } })),
  };
}
export type Run = ReturnType<typeof useRun>;
export function RunHud({
  run,
  label,
  children,
}: {
  run: Run;
  label: string;
  children?: ReactNode;
}) {
  const { arcade, score, combo, hearts, lives, left, seconds, over } = run;
  const { slow } = arcade.clock;
  const worth = times(combo);
  return (
    <>
      <div className="runHud">
        <strong key={score}>{score}</strong>
        {worth > 1 && (
          <b key={worth} className="combo">
            <Flame aria-hidden="true" />×{worth}
          </b>
        )}
        {!slow && Number.isFinite(lives) && (
          <span role="img" aria-label={"Còn " + hearts + " mạng"}>
            {Array.from({ length: lives }, (_, i) => (
              <Heart key={i} size={20} className={i < hearts ? "on" : ""} />
            ))}
          </span>
        )}
        <div className="gameTools">
          <ClockButtons
            clock={arcade.clock}
            label={label}
            disabled={!arcade.started || over}
          />
          <button
            aria-label="Kết thúc và xem kết quả"
            title="Kết thúc"
            disabled={!arcade.started || over}
            onClick={run.end}
          >
            <Flag />
          </button>
        </div>
      </div>
      {!!seconds && !slow && (
        <div
          className={"runTime" + (left <= 10 ? " hurry" : "")}
          role="timer"
          aria-label={"Còn " + Math.ceil(left) + " giây"}
        >
          <i style={{ width: (100 * left) / seconds + "%" }} />
        </div>
      )}
      {children}
    </>
  );
}
/** The last answer in one line, so nothing has to stop for it. */
export function News({ run, hint }: { run: Run; hint: string }) {
  const { news, played } = run;
  return (
    <p
      key={played.length + (news?.text ?? "")}
      className={"news" + (news ? (news.right ? " won" : " lost") : "")}
      role="status"
    >
      {news ? (news.right ? "✓ " : "✕ ") + news.text : hint}
    </p>
  );
}
export type { Arcade };

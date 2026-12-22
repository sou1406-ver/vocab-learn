import { useEffect, useRef, useState } from "react";
import { useClock, type Clock } from "../clock";
import { play, talking } from "../fx/sound";
/** A clock that waits for the start button; shared by the timed games. */
export function useArcade() {
  const clock = useClock(false);
  const [started, start] = useState(false);
  return {
    clock,
    started,
    begin() {
      start(true);
      play("go");
      clock.pause(false);
      // On a phone the title would push a timed game off the screen.
      if (matchMedia("(max-width: 960px)").matches)
        document.querySelector(".playBoard")?.scrollIntoView();
    },
  };
}
export type Arcade = ReturnType<typeof useArcade>;
export function Veil({ arcade }: { arcade: Arcade }) {
  if (!arcade.clock.paused) return null;
  return (
    <div className="veil">
      <button onClick={arcade.begin}>
        {arcade.started ? "Chơi tiếp" : "Bắt đầu"}
      </button>
    </div>
  );
}
/** Burning time bar. Give it a key per turn; calm mode has no time limit. */
export function Fuse({
  clock,
  seconds,
  end,
}: {
  clock: Clock;
  seconds: number;
  end: () => void;
}) {
  const bar = useRef<HTMLElement>(null);
  const [hurry, rush] = useState(false);
  useEffect(() => {
    if (clock.slow || clock.paused) return;
    let told = 4;
    const id = setInterval(() => {
      const burnt = Number(bar.current?.getAnimations()[0]?.currentTime ?? 0);
      const left = Math.ceil(seconds - burnt / 1000);
      rush(left <= 3);
      if (left >= told || left < 1) return;
      told = left;
      if (!talking()) play("tick");
    }, 100);
    return () => clearInterval(id);
  }, [clock.slow, clock.paused, seconds]);
  if (clock.slow) return null;
  return (
    <div
      className={"fuse" + (hurry ? " hurry" : "")}
      data-paused={clock.paused}
      aria-hidden="true"
    >
      <i
        ref={bar}
        style={{ animationDuration: seconds + "s" }}
        onAnimationEnd={end}
      />
    </div>
  );
}

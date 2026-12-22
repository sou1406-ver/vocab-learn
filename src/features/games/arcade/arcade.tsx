import { useState } from "react";
import { useClock, type Clock } from "../clock";
/** A clock that waits for the start button; shared by the timed games. */
export function useArcade() {
  const clock = useClock(false);
  const [started, start] = useState(false);
  return {
    clock,
    started,
    begin() {
      start(true);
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
  if (clock.slow) return null;
  return (
    <div className="fuse" data-paused={clock.paused} aria-hidden="true">
      <i style={{ animationDuration: seconds + "s" }} onAnimationEnd={end} />
    </div>
  );
}

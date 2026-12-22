import { useEffect, useState } from "react";
import { Pause, Play, Timer, TimerOff } from "lucide-react";
export function useClock(started = true) {
  const [paused, pause] = useState(!started);
  const [slow, relax] = useState(
    () =>
      localStorage.getItem("muc.calm") === "true" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    function visibility() {
      if (document.hidden) pause(true);
    }
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);
  function toggle() {
    localStorage.setItem("muc.calm", String(!slow));
    relax(!slow);
  }
  return { paused, pause, slow, toggle };
}
export type Clock = ReturnType<typeof useClock>;
export function ClockButtons({
  clock: { paused, pause, slow, toggle },
  label,
  disabled,
}: {
  clock: Clock;
  label: string;
  disabled?: boolean;
}) {
  return (
    <>
      <button disabled={disabled} aria-pressed={slow} onClick={toggle}>
        {slow ? <TimerOff /> : <Timer />}
        {slow ? "Tắt giờ" : label}
      </button>
      <button
        aria-label={paused ? "Chơi tiếp" : "Tạm dừng"}
        disabled={disabled}
        onClick={() => pause(!paused)}
      >
        {paused ? <Play /> : <Pause />}
      </button>
    </>
  );
}

import { burst, confetti, glow, shake, type Target } from "./sparks";
import { play } from "./sound";
const board = () => document.querySelector(".playBoard");
const steps = [0, 2, 4, 7, 9, 12];
/** The right sound climbs a scale while the answers stay right. */
export const climb = (combo: number) =>
  steps[Math.max(0, Math.min(combo - 1, steps.length - 1))];
let combo = 0;
let last = -100;
// A game and its end-of-turn panel can both report the same answer.
function repeated() {
  const now = performance.now();
  const soon = now - last < 60;
  last = now;
  return soon;
}
export const fresh = () => {
  combo = 0;
};
export function good(at?: Target) {
  if (repeated()) return;
  combo++;
  play("right", climb(combo));
  const spot =
    at ?? board()?.querySelector(".right, .solved, .line, .turnResult strong");
  burst(spot, Math.min(12 + combo * 4, 36));
  if (combo > 2) glow(board(), "#ffda50");
}
export function bad() {
  if (repeated()) return;
  combo = 0;
  play("wrong");
  shake(board());
  glow(board(), "#ff4766");
}
/** A mistake that still leaves another try. */
export function slip() {
  play("slip");
  shake(board(), 4);
}
/** The end of a round: how much was right, and whether it is a new best. */
export function finale(share: number, best: boolean) {
  play(share >= 0.8 ? "win" : "end");
  if (share >= 0.8) confetti(share === 1 ? 150 : 80);
  if (best) setTimeout(() => play("record"), 650);
}

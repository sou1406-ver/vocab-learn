type Bit = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  color: string;
  life: number;
  left: number;
  spin: number;
  fall: number;
};
type Beam = { from: Point; to: Point; left: number };
type Point = { x: number; y: number };
export type Target = Element | Point | null | undefined;
const party = ["#ffda50", "#cd1238", "#fffaf0", "#7fd8a6", "#8b73ed"];
export const still = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
let canvas: HTMLCanvasElement | undefined;
let bits: Bit[] = [];
let beams: Beam[] = [];
let before = 0;
let running = false;
function frame(now: number) {
  const pen = canvas!.getContext("2d")!;
  const dt = Math.min(0.04, (now - before) / 1000);
  before = now;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.clearRect(0, 0, canvas!.width, canvas!.height);
  const ratio = canvas!.width / innerWidth;
  for (const b of bits) {
    b.left -= dt;
    b.dy += b.fall * dt;
    b.dx *= 1 - 1.6 * dt;
    b.x += b.dx * dt;
    b.y += b.dy * dt;
    pen.globalAlpha = Math.max(0, Math.min(1, (b.left / b.life) * 2));
    pen.fillStyle = b.color;
    pen.setTransform(ratio, 0, 0, ratio, b.x * ratio, b.y * ratio);
    pen.rotate(b.spin * b.left);
    pen.fillRect(-b.size / 2, -b.size / 3, b.size, b.size * 0.66);
  }
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  for (const b of beams) {
    b.left -= dt;
    pen.globalAlpha = Math.max(0, b.left / 0.18);
    pen.lineCap = "round";
    for (const [color, width] of [
      ["#ffda50", 12],
      ["#fffaf0", 4],
    ] as const) {
      pen.strokeStyle = color;
      pen.lineWidth = width;
      pen.beginPath();
      pen.moveTo(b.from.x, b.from.y);
      pen.lineTo(b.to.x, b.to.y);
      pen.stroke();
    }
  }
  bits = bits.filter((b) => b.left > 0);
  beams = beams.filter((b) => b.left > 0);
  if (bits.length || beams.length) return requestAnimationFrame(frame);
  running = false;
  canvas!.remove();
}
function run() {
  if (running) return;
  running = true;
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.className = "sparks";
    canvas.setAttribute("aria-hidden", "true");
  }
  const ratio = Math.min(2, devicePixelRatio);
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  document.body.append(canvas);
  before = performance.now();
  requestAnimationFrame(frame);
}
export function middle(target: Target): Point | undefined {
  if (!(target instanceof Element)) return target ?? undefined;
  const { left, top, width, height } = target.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}
/** Throws bits out of the middle of an element. */
export function burst(target: Target, count = 16, colors = party) {
  const from = middle(target);
  if (!from || still()) return;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 260;
    const life = 0.45 + Math.random() * 0.35;
    bits.push({
      ...from,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed - 90,
      size: 6 + Math.random() * 8,
      color: colors[i % colors.length],
      life,
      left: life,
      spin: Math.random() * 14 - 7,
      fall: 620,
    });
  }
  run();
}
/** Paper falling over the whole screen. */
export function confetti(count = 110) {
  if (still()) return;
  for (let i = 0; i < count; i++) {
    const life = 1.6 + Math.random() * 1.2;
    bits.push({
      x: Math.random() * innerWidth,
      y: -20 - Math.random() * innerHeight * 0.4,
      dx: Math.random() * 120 - 60,
      dy: 160 + Math.random() * 160,
      size: 8 + Math.random() * 8,
      color: party[i % party.length],
      life,
      left: life,
      spin: Math.random() * 10 - 5,
      fall: 130,
    });
  }
  run();
}
export function beam(from: Target, to: Target) {
  const [a, b] = [middle(from), middle(to)];
  if (!a || !b || still()) return;
  beams.push({ from: a, to: b, left: 0.18 });
  run();
}
export function shake(target?: Element | null, far = 7) {
  if (!target || still()) return;
  target.animate(
    [0, -far, far, -far / 2, far / 2, 0].map((x) => ({
      transform: `translateX(${x}px)`,
    })),
    { duration: 280 },
  );
}
/** A coloured glow at the edges of the board. */
export function glow(target: Element | null, color: string) {
  if (!target || still()) return;
  target.animate(
    [
      { boxShadow: "inset 0 0 0 5px " + color + ", 0 0 38px " + color },
      { boxShadow: "inset 0 0 0 0 #0000, 0 0 0 #0000" },
    ],
    { duration: 480, easing: "ease-out" },
  );
}

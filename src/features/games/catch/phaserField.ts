import Phaser from "phaser";
import type { Card } from "../game";
export type FieldState = {
  paused: boolean;
  slow: boolean;
  /** Pixels a second. */
  speed: number;
  /** Seconds between two words. */
  gap: number;
  /** A new number clears the sky. */
  wave: number;
  mood: "neutral" | "happy" | "surprised";
};
type Drop = { box: Phaser.GameObjects.Container; card: Card; speed: number };
const size = 124;
/** Mực runs where the finger or the arrow keys lead, under a rain of words. */
export function mountField(
  host: HTMLElement,
  state: () => FieldState,
  serve: (air: Card[]) => Card | undefined,
  caught: (card: Card, at: { x: number; y: number }) => void,
  lost: (card: Card) => void,
  ready: () => void,
) {
  class Alley extends Phaser.Scene {
    private pet!: Phaser.GameObjects.Image;
    private drops: Drop[] = [];
    private aim = new Phaser.Math.Vector2(324, 410);
    private wait = 0;
    private wave = 0;
    private lanes: number[] = [];
    private mood = "neutral";
    private held = new Set<string>();
    preload() {
      for (const mood of ["neutral", "happy", "surprised"])
        this.load.image(mood, "/characters/pet/" + mood + ".webp");
    }
    create() {
      this.add.rectangle(324, 250, 648, 500, 0x15131a, 0.3);
      this.pet = this.add
        .image(324, 410, "neutral")
        .setDisplaySize(size, size)
        .setDepth(2);
      const follow = (p: Phaser.Input.Pointer) =>
        // A finger would cover Mực, so it runs a little above it.
        this.aim.set(p.x, p.y - (p.wasTouch ? 60 : 0));
      this.input.on("pointermove", follow);
      this.input.on("pointerdown", follow);
      const key = (e: KeyboardEvent) => {
        if (!e.key.startsWith("Arrow")) return;
        if (e.type === "keydown") {
          this.held.add(e.key);
          e.preventDefault();
        } else this.held.delete(e.key);
      };
      window.addEventListener("keydown", key);
      window.addEventListener("keyup", key);
      this.events.once("destroy", () => {
        window.removeEventListener("keydown", key);
        window.removeEventListener("keyup", key);
      });
      ready();
    }
    private spawn() {
      const card = serve(this.drops.map((d) => d.card));
      if (!card) return;
      const free = [0, 1, 2, 3].filter((l) => !this.lanes.includes(l));
      const lane = Phaser.Utils.Array.GetRandom(free);
      this.lanes = [...this.lanes, lane].slice(-2);
      const label = this.add
        .text(0, 0, card.text, {
          fontFamily: "Be Vietnam Pro, sans-serif",
          fontSize: "30px",
          fontStyle: "bold",
          color: "#17151a",
        })
        .setOrigin(0.5);
      const wide = Math.max(84, label.width + 30);
      const panel = this.add
        .graphics()
        .fillStyle(0x131217)
        .fillRoundedRect(-wide / 2, -24, wide, 56, 12)
        .fillStyle(0xfffaf0)
        .fillRoundedRect(-wide / 2, -28, wide, 54, 12);
      const x = Phaser.Math.Clamp(
        85 + lane * 160 + Phaser.Math.Between(-30, 30),
        wide / 2 + 4,
        644 - wide / 2,
      );
      this.drops.push({
        card,
        box: this.add.container(x, -36, [panel, label]).setSize(wide, 56),
        speed: Phaser.Math.FloatBetween(0.85, 1.2),
      });
    }
    private away(drop: Drop, up = false) {
      this.drops = this.drops.filter((d) => d !== drop);
      this.tweens.add({
        targets: drop.box,
        alpha: 0,
        scale: up ? 1.3 : 0.6,
        duration: 160,
        onComplete: () => drop.box.destroy(),
      });
    }
    private run(dt: number) {
      const keys = this.held;
      const x = Number(keys.has("ArrowRight")) - Number(keys.has("ArrowLeft"));
      const y = Number(keys.has("ArrowDown")) - Number(keys.has("ArrowUp"));
      if (x || y) this.aim.set(this.pet.x + x * 90, this.pet.y + y * 90);
      this.aim.x = Phaser.Math.Clamp(this.aim.x, 50, 598);
      this.aim.y = Phaser.Math.Clamp(this.aim.y, 220, 436);
      const far = Phaser.Math.Distance.BetweenPoints(this.pet, this.aim);
      const step = Math.min(far, 760 * dt);
      if (far > 1) {
        const turn = (this.aim.x - this.pet.x) / far;
        this.pet.x += turn * step;
        this.pet.y += ((this.aim.y - this.pet.y) / far) * step;
        this.pet.setAngle(far > 12 ? turn * 10 : 0);
      }
    }
    update(_time: number, delta: number) {
      const { paused, slow, speed, gap, wave, mood } = state();
      if (mood !== this.mood) {
        this.mood = mood;
        this.pet.setTexture(mood).setDisplaySize(size, size);
      }
      if (wave !== this.wave) {
        this.wave = wave;
        this.drops.forEach((d) => this.away(d));
        this.wait = 1.3;
      }
      if (paused) return;
      const dt = Math.min(0.05, delta / 1000);
      const rate = slow ? 0.45 : 1;
      this.run(dt);
      this.wait -= dt * rate;
      if (this.wait <= 0 && this.drops.length < 7) {
        this.spawn();
        this.wait = gap;
      }
      for (const d of [...this.drops]) {
        d.box.y += speed * d.speed * dt * rate;
        const near =
          Math.abs(d.box.x - this.pet.x) < d.box.width / 2 + 22 &&
          Math.abs(d.box.y - this.pet.y) < 56;
        if (near) {
          this.away(d, true);
          const { left, top, width } = host.getBoundingClientRect();
          const scale = width / 648;
          caught(d.card, {
            x: left + d.box.x * scale,
            y: top + d.box.y * scale,
          });
        } else if (d.box.y > 530) {
          this.away(d);
          lost(d.card);
        }
      }
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    width: 648,
    height: 500,
    parent: host,
    transparent: true,
    audio: { noAudio: true },
    scene: Alley,
    banner: false,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  });
  return () => game.destroy(true);
}

import Phaser from "phaser";
import type { Card } from "../game";
export type FieldState = {
  options: Card[];
  paused: boolean;
  choice: number | null;
  correct: number;
  slow: boolean;
};
export function mountField(
  host: HTMLElement,
  state: () => FieldState,
  choose: (i: number) => void,
  ready: () => void,
) {
  const centers = [108, 324, 540];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  class Alley extends Phaser.Scene {
    private pet!: Phaser.GameObjects.Image;
    private drops: Phaser.GameObjects.Container[] = [];
    private current?: Card[];
    private elapsed = 0;
    private caught = false;
    preload() {
      this.load.image("muc", "/characters/pet/neutral.webp");
      this.load.image("joy", "/characters/pet/happy.webp");
      this.load.image("oops", "/characters/pet/surprised.webp");
    }
    create() {
      this.add.rectangle(324, 250, 648, 500, 0x15131a, 0.35);
      for (const x of centers) {
        this.add.rectangle(x, 250, 204, 500, 0x100f16, 0.24);
        this.add.ellipse(x, 449, 162, 30, 0x06060a, 0.63);
      }
      this.add.rectangle(324, 390, 648, 4, 0xffdb54);
      this.pet = this.add.image(324, 390, "muc").setDisplaySize(143, 143);
      this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
        if (!state().paused)
          choose(Phaser.Math.Clamp(Math.floor(p.x / 216), 0, 2));
      });
      ready();
    }
    update(_time: number, delta: number) {
      const { options, choice, correct, paused, slow } = state();
      if (options !== this.current) {
        this.current = options;
        this.elapsed = 0;
        this.caught = false;
        this.drops.forEach((d) => d.destroy());
        this.pet
          .setTexture("muc")
          .setDisplaySize(143, 143)
          .setPosition(324, 390);
        this.drops = options.map((c, i) => {
          const panel = this.add
            .graphics()
            .fillStyle(0x131217)
            .fillRoundedRect(-98, -39, 198, 86, 12)
            .fillStyle(0xfffaf0)
            .fillRoundedRect(-97, -42, 194, 80, 10);
          const label = this.add
            .text(0, -2, c.text, {
              fontFamily: "Be Vietnam Pro, sans-serif",
              fontSize: "34px",
              fontStyle: "bold",
              color: "#17151a",
            })
            .setOrigin(0.5);
          if (label.width > 176) label.setScale(176 / label.width);
          return this.add.container(centers[i], 52, [panel, label]);
        });
      }
      if (paused) return;
      if (choice !== null) {
        if (!this.caught) {
          this.caught = true;
          this.pet
            .setTexture(choice === correct ? "joy" : "oops")
            .setDisplaySize(143, 143);
          const target = centers[choice] ?? 324;
          this.tweens.add({
            targets: this.pet,
            x: target,
            duration: calm ? 0 : 145,
            ease: "Cubic.Out",
          });
          this.drops.forEach((d, i) => {
            d.setAlpha(i === correct ? 1 : 0.35);
            if (i === correct)
              d.addAt(this.add.rectangle(0, 0, 209, 100, 0xffdb54), 0);
            this.tweens.add({
              targets: d,
              y: 220,
              duration: calm ? 0 : 165,
              ease: "Cubic.Out",
            });
          });
        }
        return;
      }
      if (!slow) this.elapsed += Math.min(70, delta);
      const progress = this.elapsed / 8500;
      this.drops.forEach(
        (d, i) =>
          (d.y = calm
            ? 148
            : 52 + progress * 272 + (slow ? Math.sin(_time / 480 + i) * 6 : 0)),
      );
      if (progress >= 1) choose(-1);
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
    fps: { target: 45, forceSetTimeOut: true },
  });
  return () => game.destroy(true);
}

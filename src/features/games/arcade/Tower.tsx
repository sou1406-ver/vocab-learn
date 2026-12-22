import { useEffect, useRef, useState } from "react";
import { beam, burst, shake } from "../fx/sparks";
import { play } from "../fx/sound";
import type { Card, RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { TypeBox } from "../Type";
import { clash, stream } from "../words";
import { Veil } from "./arcade";
const lanes = [0, 1, 2];
/** Monsters to a wave; then the boss comes. */
export const wave = 7;
const health = 4;
type Monster = {
  key: number;
  card: Card;
  lane: number;
  seconds: number;
  /** A word met for the first time is written out, to be copied. */
  shown: boolean;
  look: "word" | "picture";
};
type Boss = { card: Card; hp: number; shown: boolean };
export default function Tower({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade, hits } = run;
  const { slow } = arcade.clock;
  const [words] = useState(() =>
    stream(pool.filter((c) => c.text.length <= 9)),
  );
  const [horde, march] = useState<Monster[]>([]);
  const [boss, face] = useState<Boss>();
  const [sent, send] = useState(0);
  const [level, up] = useState(1);
  const made = useRef(0);
  const box = useRef<HTMLInputElement>(null);
  const seconds = Math.max(7, 17 - level * 1.3 - hits * 0.06);
  const isNew = (c: Card) =>
    c.tier === "new" && !run.played.some((p) => p.id === c.id);
  function pick(): Card {
    const here = [...horde.map((m) => m.card), ...(boss ? [boss.card] : [])];
    return words.next((c) => !here.some((h) => clash(h, c)));
  }
  useEffect(() => {
    if (still || boss) return;
    if (sent >= wave && horde.length) return;
    const id = setTimeout(
      () => {
        if (sent >= wave) {
          const card = pick();
          play("door");
          return face({ card, hp: health, shown: isNew(card) });
        }
        const free = lanes.filter((l) => !horde.some((m) => m.lane === l));
        if (!free.length) return;
        const card = pick();
        const shown = isNew(card);
        march([
          ...horde,
          {
            key: ++made.current,
            card,
            lane: free[Math.floor(Math.random() * free.length)],
            // Short words run, long ones trudge.
            seconds: seconds * (0.75 + card.text.length * 0.05),
            shown,
            look: card.pictured && !shown ? "picture" : "word",
          },
        ]);
        send(sent + 1);
      },
      sent >= wave ? 900 : horde.length ? seconds * 210 : 500,
    );
    return () => clearTimeout(id);
  });
  const at = (key: number | string) =>
    document.querySelector(`[data-foe="${key}"] img`);
  function shoot(foe: Element | null) {
    play("zap");
    beam(box.current, foe);
    burst(foe, 18);
  }
  function take(text: string) {
    if (still) return false;
    if (boss && text === boss.card.text) {
      const foe = at("boss");
      shoot(foe);
      shake(foe, 14);
      if (boss.shown) words.again(boss.card);
      if (boss.hp > 1) {
        run.hit(boss.card, foe, 150);
        const card = pick();
        face({ card, hp: boss.hp - 1, shown: isNew(card) });
        // Every blow drives the boss back a little.
        const walk = foe?.closest("[data-foe]")?.getAnimations()[0];
        if (walk)
          walk.currentTime = Math.max(0, Number(walk.currentTime) - 4500);
      } else {
        play("boom");
        run.hit(boss.card, foe, 500);
        advance();
      }
      return true;
    }
    const foe = horde.find((m) => m.card.text === text);
    if (!foe) return false;
    shoot(at(foe.key));
    run.hit(foe.card, at(foe.key));
    if (foe.shown) words.again(foe.card);
    march(horde.filter((m) => m !== foe));
    return true;
  }
  function advance() {
    face(undefined);
    send(0);
    up(level + 1);
  }
  function breach(card: Card) {
    if (still) return;
    play("boom");
    words.again(card);
    run.miss(card, {
      text: "Lọt vào thành: " + card.text + " · " + card.meaning,
    });
  }
  const label = (card: Card, shown: boolean, picture = false) => (
    <span>
      {picture ? (
        <img src={"/objects/" + card.text + ".webp"} alt={card.meaning} />
      ) : (
        card.meaning
      )}
      <small lang="en">
        {shown ? card.text : card.text[0] + " ·".repeat(card.text.length - 1)}
      </small>
    </span>
  );
  return (
    <div className="runGame">
      <RunHud run={run} label="Quái chạy" />
      <div className={"siege" + (slow ? " landed" : "")} data-paused={still}>
        <em>Đợt {level}</em>
        {horde.map((m) => (
          <div
            key={m.key}
            data-foe={m.key}
            style={{
              top: 2 + m.lane * 33 + "%",
              animationDuration: m.seconds + "s",
            }}
            onAnimationEnd={() => {
              breach(m.card);
              march(horde.filter((o) => o !== m));
            }}
          >
            <img src={"/games/monster-" + (m.lane + 1) + ".webp"} alt="" />
            {label(m.card, m.shown, m.look === "picture")}
          </div>
        ))}
        {boss && (
          <div
            data-foe="boss"
            className="chief"
            onAnimationEnd={() => {
              breach(boss.card);
              advance();
            }}
          >
            <img
              src={"/games/boss-" + (boss.hp > 2 ? "full" : "hurt") + ".webp"}
              alt="Trùm"
            />
            <div>
              <i className="health">
                <i style={{ width: (100 * boss.hp) / health + "%" }} />
              </i>
              {label(boss.card, boss.shown)}
            </div>
          </div>
        )}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <TypeBox box={box} take={take} disabled={still} />
      <News
        run={run}
        hint="Gõ đúng từ của con quái nào thì bắn con đó. Con nào gần thành thì bắn trước."
      />
      {slow && !still && (horde.length > 0 || boss) && (
        <button
          className="peek"
          onClick={() => {
            const card = boss?.card ?? horde[0].card;
            words.again(card);
            run.miss(card, { free: true });
            if (boss) advance();
            else march(horde.slice(1));
          }}
        >
          Bỏ qua, xem đáp án
        </button>
      )}
    </div>
  );
}

import { useEffect, useState } from "react";
import { Bomb, Heart } from "lucide-react";
import { Fuse, Veil } from "../arcade/arcade";
import { play } from "../fx/sound";
import { shake } from "../fx/sparks";
import type { RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { TypeBox } from "../Type";
import { fits, kind, last, open, stuck, weak } from "./links";
const foes = [
  { id: "phuc", name: "Phúc", skill: 1 },
  { id: "hien", name: "Hiền", skill: 0.7 },
  { id: "linh", name: "Linh", skill: 0.5 },
  { id: "giap", name: "Giáp", skill: 0.35 },
];
/** A bomb goes back and forth; every word sends it to the other side. */
export default function Relay({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade, hits } = run;
  const [round, count] = useState(0);
  const [chain, link] = useState(() => open(0, pool));
  const [level, rise] = useState(0);
  const [lives, hurt] = useState(3);
  const [hard] = useState(() => weak(pool));
  const foe = foes[Math.min(level, foes.length - 1)];
  const { links, topic } = chain;
  const { card, by } = links[links.length - 1];
  const mine = by === "foe";
  const letter = last(card.text);
  function restart() {
    count(round + 1);
    link(open(round + 1, pool));
  }
  function take(text: string) {
    if (still || !mine) return false;
    const next = fits(chain, pool).find((c) => c.text === text);
    if (!next) {
      const used = links.some((l) => l.card.text === text);
      run.tell(
        used
          ? "“" + text + "” đã dùng trong chuỗi này."
          : topic
            ? "“" + text + "” không có trong nhóm " + topic.meaning + "."
            : text[0] !== letter
              ? "Từ phải bắt đầu bằng chữ “" + letter + "”."
              : "“" + text + "” chưa có trong từ điển của web.",
        false,
      );
      return false;
    }
    run.hit(next, document.querySelector(".typeBox"), 50 + text.length * 10);
    link({ topic, links: [...links, { card: next, by: "you" }] });
    return true;
  }
  function boom() {
    if (still) return;
    const way = kind(chain, pool);
    shake(document.querySelector(".relay"), 14);
    play("boom");
    if (way)
      run.miss(way, {
        text: "Bom nổ! Có thể gõ: " + way.text + " · " + way.meaning,
      });
    else run.tell("Hết từ để nối, chuỗi mới nhé.");
    restart();
  }
  useEffect(() => {
    if (still || mine) return;
    const id = setTimeout(
      () => {
        const left = fits(chain, pool);
        if (Math.random() >= stuck(left.length, foe.skill)) {
          const next = kind(chain, pool);
          play("knock");
          return link({ topic, links: [...links, { card: next, by: "foe" }] });
        }
        play("boom");
        shake(document.querySelector(".duel .foe"), 12);
        const out = lives === 1;
        run.bonus(out ? 1000 : 300);
        run.tell(
          out
            ? "Hạ được " + foe.name + "! Đối thủ mới giỏi hơn."
            : topic
              ? foe.name + " hết từ, bom nổ bên đó!"
              : foe.name + " bí chữ “" + letter + "”, bom nổ bên đó!",
        );
        hurt(out ? 3 : lives - 1);
        if (out) rise(level + 1);
        restart();
      },
      900 + Math.random() * 1300,
    );
    return () => clearTimeout(id);
  }, [chain, still, mine]);
  const seconds = Math.max(6, 16 - hits * 0.25);
  return (
    <div className="runGame">
      <RunHud run={run} label="Ngòi nổ" />
      <div className="duel">
        <div className={mine ? "on" : ""}>
          <b>Bạn</b>
          {mine && <Bomb aria-label="Bom ở bên bạn" />}
        </div>
        <div className="fuseBox">
          {mine && arcade.started && !run.over && (
            <Fuse
              key={round + ":" + links.length}
              clock={arcade.clock}
              seconds={seconds}
              end={boom}
            />
          )}
        </div>
        <div className={"foe" + (mine ? "" : " on")}>
          {!mine && <Bomb aria-label={"Bom ở bên " + foe.name} />}
          <span role="img" aria-label={foe.name + " còn " + lives + " mạng"}>
            {[1, 2, 3].map((n) => (
              <Heart key={n} className={n <= lives ? "on" : ""} />
            ))}
          </span>
          <b>{foe.name}</b>
          <img
            alt=""
            src={
              "/characters/" + foe.id + (mine ? "/happy" : "/worried") + ".webp"
            }
          />
        </div>
      </div>
      <div className="rule" key={round}>
        {topic ? (
          <>
            Kể một từ thuộc nhóm <strong>{topic.meaning}</strong>
          </>
        ) : (
          <>
            Từ bắt đầu bằng <strong className="letter">{letter}</strong>
          </>
        )}
      </div>
      <div className="relay">
        <ol>
          {links.slice(-4).map(({ card, by }) => (
            <li key={card.id} className={by === "you" ? "you" : ""}>
              <strong lang="en">
                {card.text.slice(0, -1)}
                {topic ? last(card.text) : <mark>{last(card.text)}</mark>}
              </strong>
              <small>{card.meaning}</small>
            </li>
          ))}
        </ol>
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <TypeBox
        take={take}
        disabled={still || !mine}
        enter
        label={mine ? "Gõ từ rồi nhấn Enter…" : foe.name + " đang nghĩ…"}
      />
      <div className="helpers">
        <small>
          {topic ? (
            "Nhóm càng cạn từ, " + foe.name + " càng dễ bí."
          ) : (
            <>
              Gài {foe.name}: kết thúc bằng <b lang="en">{hard.join(" ")}</b>
            </>
          )}
        </small>
        <button disabled={still || !mine} onClick={boom}>
          Chịu thua lượt này
        </button>
      </div>
      <News
        run={run}
        hint="Nối đúng từ để ném bom sang bên kia. Ai cầm lúc hết ngòi thì mất mạng."
      />
    </div>
  );
}

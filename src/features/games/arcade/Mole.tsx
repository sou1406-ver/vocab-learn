import { burst, shake } from "../fx/sparks";
import { play } from "../fx/sound";
import { useState } from "react";
import Challenge from "../Challenge";
import { ClockButtons } from "../clock";
import { shuffle, type Card, type RoundProps } from "../game";
import { group, groups } from "../bank/groups";
import { Fuse, useArcade, Veil, type Arcade } from "./arcade";
function Field({
  card,
  index,
  arcade,
  answer,
  result,
}: {
  card: Card;
  index: number;
  arcade: Arcade;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [holes] = useState(() => {
    const good = shuffle(group(card.id).words)
      .slice(0, 3)
      .map((w) => ({ ...w, good: true }));
    const bad = shuffle(groups.filter((g) => g.id !== card.id))
      .slice(0, 3)
      .map((g) => ({ ...shuffle(g.words)[0], good: false }));
    return shuffle([...good, ...bad, null, null, null]);
  });
  const [hit, strike] = useState<string[]>([]);
  const over = result !== undefined;
  const left = 3 - hit.length;
  return (
    <>
      <h2>
        Đập các từ chỉ {card.meaning}
        {!over && <small> còn {left}</small>}
      </h2>
      {!over && (
        <Fuse
          clock={arcade.clock}
          seconds={10 - index * 0.7}
          end={() => answer(false)}
        />
      )}
      <div className="holes" data-paused={arcade.clock.paused}>
        {holes.map((h, i) =>
          h ? (
            <button
              key={i}
              disabled={over || arcade.clock.paused || hit.includes(h.text)}
              className={
                hit.includes(h.text)
                  ? h.good
                    ? "right"
                    : "wrong"
                  : over && h.good
                    ? "late"
                    : ""
              }
              style={{ animationDelay: (i % 4) * 0.25 + "s" }}
              onClick={(e) => {
                play("thud");
                burst(e.currentTarget, 12, ["#ffda50", "#fffaf0"]);
                shake(e.currentTarget, 4);
                strike([...hit, h.text]);
                if (!h.good) answer(false);
                else if (left === 1) answer(true);
              }}
            >
              <img src="/games/mole-pop.webp" alt="" />
              <strong lang="en">{h.text}</strong>
              {over && <small>{h.meaning}</small>}
            </button>
          ) : (
            <i key={i} />
          ),
        )}
        {!over && <Veil arcade={arcade} />}
      </div>
    </>
  );
}
export default function Mole(props: RoundProps) {
  const arcade = useArcade();
  return (
    <Challenge {...props}>
      {(turn) => (
        <>
          <div className="gameTools end">
            <ClockButtons
              clock={arcade.clock}
              label="Tính giờ"
              disabled={!arcade.started || turn.result !== undefined}
            />
          </div>
          <Field {...turn} arcade={arcade} />
        </>
      )}
    </Challenge>
  );
}

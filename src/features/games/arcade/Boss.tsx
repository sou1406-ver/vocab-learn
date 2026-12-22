import { burst, shake } from "../fx/sparks";
import { play } from "../fx/sound";
import { useEffect } from "react";
import { Heart } from "lucide-react";
import Challenge from "../Challenge";
import { ClockButtons } from "../clock";
import { TypeWord } from "../kit";
import type { RoundProps } from "../game";
import { Fuse, useArcade, Veil } from "./arcade";
const lives = 3;
/** The blow lands on the boss, or the boss strikes back. */
function Blow({ won }: { won: boolean }) {
  useEffect(() => {
    const boss = document.querySelector(".fight img");
    play(won ? "slash" : "boom");
    if (!won) return;
    burst(boss, 26, ["#fffaf0", "#ffda50", "#ff4766"]);
    shake(boss, 14);
  }, [won]);
  return won ? <i className="slashed" aria-hidden="true" /> : null;
}
export default function Boss(props: RoundProps) {
  const arcade = useArcade();
  const total = props.cards.length;
  return (
    <Challenge {...props} lives={lives}>
      {({ card, index, missed, answer, result }) => {
        const hits = index - missed.length + Number(result === true);
        const hearts = lives - missed.length - Number(result === false);
        // Three mistakes end the fight, so this many hits always win it.
        const health = Math.max(0, total - lives + 1 - hits);
        return (
          <>
            <div className="fight">
              <img
                key={hits}
                className={hits ? "hurt" : ""}
                src={
                  "/games/boss-" +
                  (result || !health ? "hurt" : "full") +
                  ".webp"
                }
                alt=""
              />
              <div>
                <span>
                  Trùm
                  <i className="health">
                    <i
                      style={{
                        width: (health * 100) / (total - lives + 1) + "%",
                      }}
                    />
                  </i>
                </span>
                <span aria-label={"Bạn còn " + hearts + " mạng"}>
                  {Array.from({ length: lives }, (_, i) => (
                    <Heart
                      key={i}
                      size={22}
                      fill={i < hearts ? "#ff5f7c" : "none"}
                    />
                  ))}
                </span>
                <ClockButtons
                  clock={arcade.clock}
                  label="20 giây"
                  disabled={!arcade.started || result !== undefined}
                />
              </div>
              {result !== undefined && <Blow won={result} />}
              {result === undefined && <Veil arcade={arcade} />}
            </div>
            <h2>{card.meaning}</h2>
            {arcade.started && result === undefined && (
              <>
                <Fuse
                  clock={arcade.clock}
                  seconds={20}
                  end={() => answer(false)}
                />
                <TypeWord word={card.text} answer={answer} result={result} />
              </>
            )}
          </>
        );
      }}
    </Challenge>
  );
}

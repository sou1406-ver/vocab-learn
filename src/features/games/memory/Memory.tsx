import { useEffect, useState } from "react";
import { HelpCircle, Volume2, Zap } from "lucide-react";
import { Veil } from "../arcade/arcade";
import { play } from "../fx/sound";
import { burst } from "../fx/sparks";
import { speak, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { stream } from "../words";
import { deck, lay, size } from "./decks";
const full = 24;
const across = (level: number) => (size(level) % 3 ? 4 : 3);
/** Every look costs energy, every pair gives some back; tables never end. */
export default function Memory({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: Infinity });
  const { still, arcade } = run;
  const { slow } = arcade.clock;
  const [words] = useState(() => stream(pool));
  const [level, climb] = useState(0);
  const deal = (n: number) => {
    const now = deck(n, words, pool);
    return { name: now.name, pairs: now.pairs, tiles: lay(now, across(n)) };
  };
  const [table, set] = useState(() => deal(0));
  const [open, turn] = useState<number[]>([]);
  const [solved, solve] = useState<string[]>([]);
  const [energy, spend] = useState(14);
  /** Tiles that were looked at, so only a forgotten one counts as missed. */
  const [seen, see] = useState<number[]>([]);
  const { tiles, pairs, name } = table;
  const [a, b] = open;
  const match = open.length === 2 && tiles[a].id === tiles[b].id;
  const cleared = solved.length === pairs.length;
  useEffect(() => {
    if (open.length !== 2) return;
    const id = setTimeout(() => turn([]), match ? 350 : 1000);
    return () => clearTimeout(id);
  }, [open, match]);
  useEffect(() => {
    if (!cleared || still) return;
    const id = setTimeout(() => {
      play("go");
      climb(level + 1);
      set(deal(level + 1));
      solve([]);
      see([]);
      turn([]);
      spend((e) => Math.min(full, e + 3));
    }, 800);
    return () => clearTimeout(id);
  });
  function flip(i: number, at: Element) {
    if (still || cleared || solved.includes(tiles[i].id) || open.includes(i))
      return;
    // A third tile simply closes the two that did not match.
    const shown = open.length === 2 ? [] : open;
    turn([...shown, i]);
    see([...new Set([...seen, i])]);
    play("flip");
    const { face, id } = tiles[i];
    if (face.sound) speak(face.text);
    if (!shown.length) return;
    const { card } = pairs.find((p) => p.card.id === tiles[shown[0]].id)!;
    if (tiles[shown[0]].id === id) {
      run.hit(card, at);
      burst(document.querySelector(`[data-tile="${shown[0]}"]`), 12);
      solve([...solved, id]);
      return spend(Math.min(full, energy + 2));
    }
    const left = energy - 1;
    spend(left);
    const twin = tiles.findIndex((t, k) => t.id === card.id && k !== shown[0]);
    if (seen.includes(twin)) run.miss(card, { free: true });
    else play("slip");
    if (left <= 0 && !slow) run.lose();
  }
  return (
    <div className="runGame">
      <RunHud run={run} label="Năng lượng">
        <div className="energy">
          <Zap aria-hidden="true" />
          <i>
            <i style={{ width: (100 * energy) / full + "%" }} />
          </i>
          <span>
            {slow ? "không giới hạn" : "còn " + energy + " lần lật sai"}
          </span>
        </div>
      </RunHud>
      <div className="rule" key={level}>
        Bàn {level + 1} <strong>{name}</strong>
      </div>
      <div className="table" data-columns={across(level)}>
        {tiles.map(({ id, face }, i) => {
          const found = solved.includes(id);
          const up = found || open.includes(i);
          return (
            <button
              key={level + ":" + i}
              data-tile={i}
              disabled={still || found}
              className={
                (up ? "up" : "") +
                (found ? " solved" : "") +
                (open.length === 2 && !match && open.includes(i) ? " no" : "")
              }
              aria-label={
                up ? (face.sound ? "Tiếng đọc" : face.text) : "Thẻ " + (i + 1)
              }
              onClick={(e) => flip(i, e.currentTarget)}
            >
              {!up ? (
                <HelpCircle />
              ) : face.picture ? (
                <img src={"/objects/" + face.text + ".webp"} alt="" />
              ) : face.sound && !found ? (
                <Volume2 />
              ) : (
                <span lang={face.lang}>{face.text}</span>
              )}
            </button>
          );
        })}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <News
        run={run}
        hint="Lật hai thẻ cùng cặp. Lật sai tốn năng lượng, đúng thì được thêm."
      />
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Veil } from "../arcade/arcade";
import { guest, menu, order, shelf, type Guest, type Tray } from "../bank/shop";
import { slip } from "../fx/fx";
import { play } from "../fx/sound";
import { shake } from "../fx/sparks";
import { speak, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
type Client = Guest & { key: number; face: number; seconds: number };
const shiftLength = 6;
const seats = [0, 1, 2];
/** A counter with a queue: fill the tray, then hand it to the right person. */
export default function Market({ finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade, hits } = run;
  const { slow } = arcade.clock;
  const [shift, change] = useState(0);
  const [served, serve] = useState(0);
  const [queue, line] = useState<(Client | undefined)[]>([]);
  const [tray, fill] = useState<Tray>({});
  const [stock, supply] = useState(() => ({ goods: shelf(), dishes: menu() }));
  const made = useRef(0);
  const cafe = shift % 2 === 1;
  const count = Object.values(tray).reduce((a, b) => a + b, 0);
  const waiting = queue.filter(Boolean).length;
  const full = waiting === seats.length;
  useEffect(() => {
    if (still || full) return;
    const id = setTimeout(
      () => {
        const seat = seats.find((s) => !queue[s])!;
        let next: Guest;
        do next = cafe ? guest(stock.dishes) : order(stock.goods, shift);
        while (queue.some((q) => q?.text === next.text));
        const seconds = Math.max(16, 42 - shift * 3 - hits * 0.4);
        const client = {
          ...next,
          key: ++made.current,
          face: 1 + (made.current % 4),
          seconds,
        };
        line(seats.map((s) => (s === seat ? client : queue[s])));
        if (!waiting) speak(next.text, 0.95);
      },
      waiting ? 4200 : 500,
    );
    return () => clearTimeout(id);
  });
  function add(name: string) {
    if (still) return;
    play("eat", tray[name] ?? 0);
    if (cafe) return fill({ [name]: 1 });
    if ((tray[name] ?? 0) > 3) return slip();
    fill({ ...tray, [name]: (tray[name] ?? 0) + 1 });
  }
  function leave(client: Client) {
    line(queue.map((q) => (q === client ? undefined : q)));
  }
  function hand(client: Client, at: Element) {
    if (still) return;
    if (!count) {
      speak(client.text, 0.9);
      return run.tell("Khay trống. Lấy đồ ở dưới rồi đưa cho khách.", false);
    }
    fill({});
    const wait = at.querySelector(".patience i")?.getAnimations()[0];
    if (!client.ok(tray)) {
      // The wrong thing does not end it, but the wait gets a lot shorter.
      if (wait)
        wait.currentTime =
          Number(wait.currentTime) + client.seconds * 1000 * 0.35;
      shake(at, 8);
      return run.miss(client, {
        free: true,
        text: "Khách lắc đầu, họ cần: " + client.meaning,
      });
    }
    const left = wait
      ? 1 - Number(wait.currentTime) / (client.seconds * 1000)
      : 0;
    play("coin");
    run.hit(client, at, 100 + Math.round(10 * Math.max(0, left)) * 10);
    if (served + 1 < shiftLength) {
      serve(served + 1);
      return leave(client);
    }
    play("door");
    serve(0);
    change(shift + 1);
    line([]);
    supply({ goods: shelf(), dishes: menu() });
  }
  return (
    <div className="runGame">
      <RunHud run={run} label="Khách đợi" />
      <div className="rule" key={shift}>
        Ca {shift + 1} <strong>{cafe ? "Quán ăn" : "Quầy chợ"}</strong> còn{" "}
        {shiftLength - served} khách
      </div>
      <div className={"queue" + (slow ? " landed" : "")} data-paused={still}>
        {seats.map((s) => {
          const c = queue[s];
          return c ? (
            <button
              key={c.key}
              disabled={still}
              onClick={(e) => hand(c, e.currentTarget)}
            >
              <img src={"/games/suspect-" + c.face + ".webp"} alt="" />
              <span lang="en">{c.text}</span>
              <span className="patience">
                <i
                  style={{ animationDuration: c.seconds + "s" }}
                  onAnimationEnd={() => {
                    if (still) return;
                    run.miss(c, { text: "Khách bỏ đi: " + c.meaning });
                    leave(c);
                  }}
                />
              </span>
            </button>
          ) : (
            <div key={"seat" + s} aria-hidden="true" />
          );
        })}
      </div>
      <div className={"counter " + (cafe ? "cafe" : "market")}>
        {cafe ? (
          <div className="dishes" lang="en">
            {stock.dishes.map((d) => (
              <button
                key={d.name}
                disabled={still}
                className={tray[d.name] ? "chosen" : ""}
                onClick={() => add(d.name)}
              >
                <strong>{d.name}</strong>
                <b>${d.price}</b>
                <small>{d.has}</small>
              </button>
            ))}
          </div>
        ) : (
          <div className="goods">
            {stock.goods.map((g) => (
              <button
                key={g.name}
                aria-label={g.name + ", trên khay " + (tray[g.name] ?? 0)}
                disabled={still}
                className={tray[g.name] ? "chosen" : ""}
                onClick={() => add(g.name)}
              >
                <img src={"/objects/" + g.name + ".webp"} alt="" />
                {!!tray[g.name] && <b>{tray[g.name]}</b>}
              </button>
            ))}
          </div>
        )}
        {!run.over && <Veil arcade={arcade} />}
      </div>
      <div className="helpers">
        <button disabled={still || !count} onClick={() => fill({})}>
          <RotateCcw />
          Bỏ hết khỏi khay
        </button>
      </div>
      <News
        run={run}
        hint="Lấy đúng thứ khách cần rồi chạm vào khách để đưa. Ai sắp hết kiên nhẫn thì phục vụ trước."
      />
    </div>
  );
}

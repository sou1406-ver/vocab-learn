import { useEffect, useState } from "react";
import { Mail as Letter } from "lucide-react";
import { Veil } from "../arcade/arcade";
import type { Ask } from "../bank/asks";
import { hours, mail, on, rooms, type Plan, type Spot } from "../bank/diary";
import { play } from "../fx/sound";
import { shake } from "../fx/sparks";
import { shuffle, type RoundProps } from "../game";
import { News, RunHud, useRun } from "../run";
import { useKey } from "../Turn";
/** This many unread mails and the boss notices. */
const most = 5;
const dayLength = 12;
/** Mails keep coming; each one changes the diary, and the diary is the clue. */
export default function Office({ pool, finish }: RoundProps) {
  const run = useRun({ finish, lives: 3 });
  const { still, arcade, hits } = run;
  const { slow } = arcade.clock;
  const [asks] = useState(() => shuffle(pool as Ask[]));
  const [desk, set] = useState(() => {
    const day: Plan[] = [];
    return { day, mail: mail(day), done: 0 };
  });
  const [unread, pile] = useState(1);
  const { day, done } = desk;
  // Every fifth thing is somebody at the desk with a question.
  const ask = done % 5 === 4 ? asks[Math.floor(done / 5) % asks.length] : null;
  const [options, sort] = useState<string[]>([]);
  useEffect(() => {
    if (still || slow) return;
    const id = setTimeout(
      () => {
        if (unread < most) {
          play("knock");
          return pile(unread + 1);
        }
        play("boom");
        shake(document.querySelector(".diary"), 10);
        run.miss(ask ?? desk.mail, {
          text: "Hộp thư tràn rồi! Sếp dọn bớt giúp bạn.",
        });
        pile(2);
      },
      Math.max(5000, 13000 - hits * 220),
    );
    return () => clearTimeout(id);
  }, [unread, still, slow]);
  function next(plans: Plan[]) {
    const count = done + 1;
    const fresh = count % dayLength === 0;
    if (fresh) {
      play("record");
      run.bonus(500);
    }
    const left = fresh ? [] : plans;
    set({ day: left, mail: mail(left), done: count });
    pile(Math.max(1, unread - 1));
    if (count % 5 === 4)
      sort(shuffle(asks[Math.floor(count / 5) % asks.length].options));
  }
  function tap(spot: Spot, at: Element) {
    if (still || ask) return;
    if (!desk.mail.ok(spot)) {
      shake(at, 6);
      return run.miss(desk.mail, {
        text: on(day, spot)
          ? "Chỗ này có người rồi."
          : "Chưa đúng chỗ, đọc lại thư nhé.",
      });
    }
    run.hit(desk.mail, at);
    play("flip");
    next(desk.mail.apply(day, spot));
  }
  function reply(option?: string) {
    if (still || !ask || !option) return;
    if (option === ask.options[0]) {
      run.hit(ask, document.querySelector(".letter"));
      if (/___/.test(ask.body)) run.tell(ask.body.replace("___", option));
    } else run.miss(ask, { text: ask.oops ?? "Đúng là: " + ask.options[0] });
    next(day);
  }
  useKey((key) => reply(options[Number(key) - 1]));
  return (
    <div className="runGame">
      <RunHud run={run} label="Thư đến" />
      <div className="inbox">
        <b>Ngày {1 + Math.floor(done / dayLength)}</b>
        <span role="img" aria-label={unread + " trên " + most + " thư chờ"}>
          {Array.from({ length: most }, (_, i) => (
            <Letter key={i} className={i < unread ? "on" : ""} />
          ))}
        </span>
        <small>{unread >= most - 1 ? "Sắp tràn hộp thư!" : "Hộp thư"}</small>
      </div>
      <article className="letter" key={done} lang="en">
        {ask?.title && <b>{ask.title}</b>}
        <p>{ask ? ask.body.replace("___", "______") : desk.mail.text}</p>
        {ask?.question && <strong>{ask.question}</strong>}
      </article>
      {ask ? (
        <div className="replies">
          {options.map((o, i) => (
            <button key={o} disabled={still} onClick={() => reply(o)}>
              <kbd>{i + 1}</kbd>
              {o}
            </button>
          ))}
          {!run.over && <Veil arcade={arcade} />}
        </div>
      ) : (
        <div className="diary" lang="en">
          <i />
          {Array.from({ length: rooms }, (_, r) => (
            <b key={r}>Room {r + 1}</b>
          ))}
          {hours.map(([time], hour) => [
            <i key={time}>{time}</i>,
            ...Array.from({ length: rooms }, (_, r) => {
              const spot = { hour, room: r + 1 };
              const plan = on(day, spot);
              return (
                <button
                  key={time + r}
                  disabled={still}
                  className={plan ? "taken" : ""}
                  aria-label={
                    time + ", Room " + (r + 1) + ", " + (plan?.text ?? "free")
                  }
                  onClick={(e) => tap(spot, e.currentTarget)}
                >
                  {plan?.text}
                </button>
              );
            }),
          ])}
          {!run.over && <Veil arcade={arcade} />}
        </div>
      )}
      <News
        run={run}
        hint="Đọc thư rồi chạm đúng ô trên lịch: đặt, dời hoặc hủy. Đừng để hộp thư đầy."
      />
    </div>
  );
}

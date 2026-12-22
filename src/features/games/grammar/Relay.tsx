import { bad, good, slip } from "../fx/fx";
import { useState } from "react";
import { ClockButtons } from "../clock";
import { foreign, shuffle, type Card, type RoundProps } from "../game";
import { useReaction } from "../reaction";
import { Dots } from "../Turn";
import { Fuse, useArcade, Veil } from "../arcade/arcade";
const turns = 8;
type Link = { card: Card; by: "you" | "rival" | "help" };
/** An unused word for the letter that still leaves the next player a way on. */
export function follow(pool: Card[], letter: string, used: string[]) {
  const fits = pool.filter(
    (c) => c.text[0] === letter && !used.includes(c.text),
  );
  const open = fits.filter((c) => /[abcdefghlmnoprstw]$/.test(c.text));
  return shuffle((open.length ? open : fits).slice(0, 40))[0];
}
export default function Relay({ cards, pool, finish }: RoundProps) {
  const arcade = useArcade();
  const { clock, started } = arcade;
  const [links, add] = useState<Link[]>(() => [
    { card: follow(pool, cards[0].text[0], []), by: "rival" },
  ]);
  const [value, set] = useState("");
  const [note, say] = useState("");
  const mine = links.filter((l) => l.by !== "rival");
  const done = mine.length === turns;
  const last = links[links.length - 1].card.text;
  const letter = last[last.length - 1];
  const used = links.map((l) => l.card.text);
  useReaction(
    done
      ? "happy"
      : mine[mine.length - 1]?.by === "help"
        ? "surprised"
        : "neutral",
  );
  function play(card: Card, by: "you" | "help") {
    set("");
    if (by === "you") good(document.querySelector(".typeBox"));
    else bad();
    const next: Link[] = [...links, { card, by }];
    if (mine.length + 1 < turns)
      next.push({
        by: "rival",
        card: follow(
          pool,
          card.text[card.text.length - 1],
          next.map((l) => l.card.text),
        ),
      });
    add(next);
    say(
      by === "help"
        ? "Phúc nhắc: " + card.text + " · " + card.meaning
        : "✓ " + card.text + " · " + card.meaning,
    );
  }
  const help = () => play(follow(pool, letter, used), "help");
  return (
    <>
      <div className="gameHud">
        <strong>
          Từ {Math.min(mine.length + 1, turns)} / {turns}
        </strong>
        <span>{mine.filter((l) => l.by === "you").length * 100} điểm</span>
        <ClockButtons
          clock={clock}
          label="25 giây"
          disabled={!started || done}
        />
      </div>
      <Dots
        current={mine.length}
        marks={Array.from({ length: turns }, (_, i) =>
          mine[i] ? mine[i].by === "you" : undefined,
        )}
      />
      {!done && started && (
        <Fuse key={mine.length} clock={clock} seconds={25} end={help} />
      )}
      <div className="relay">
        <ol>
          {links.slice(-5).map(({ card, by }) => (
            <li key={card.id} className={by}>
              <small>
                {by === "you" ? "Bạn" : by === "help" ? "Nhắc" : "Phúc"}
              </small>
              <strong lang="en">
                {card.text.slice(0, -1)}
                <mark>{card.text[card.text.length - 1]}</mark>
              </strong>
              <small>{card.meaning}</small>
            </li>
          ))}
        </ol>
        {!done && <Veil arcade={arcade} />}
      </div>
      {done ? (
        <button
          className="action"
          autoFocus
          onClick={() =>
            finish(
              mine.filter((l) => l.by === "help").map((l) => l.card),
              undefined,
              mine.map((l) => l.card),
            )
          }
        >
          Xem kết quả
        </button>
      ) : (
        started && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const word = value.trim().toLowerCase();
              if (!word || clock.paused) return;
              const card = pool.find((c) => c.text === word);
              if (word[0] !== letter || used.includes(word) || !card) slip();
              if (word[0] !== letter)
                say("Từ phải bắt đầu bằng chữ “" + letter + "”.");
              else if (used.includes(word)) say("“" + word + "” đã dùng rồi.");
              else if (!card)
                say(
                  "“" + word + "” chưa có trong từ điển của web. Thử từ khác.",
                );
              else play(card, "you");
            }}
          >
            <input
              className="typeBox"
              lang="en"
              autoFocus
              aria-label={"Gõ từ bắt đầu bằng chữ " + letter}
              placeholder={"Từ bắt đầu bằng “" + letter + "”…"}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              value={value}
              onChange={(e) => set(e.target.value)}
            />
            <button type="button" className="peek" onClick={help}>
              Bí rồi, nhờ Phúc nhắc
            </button>
          </form>
        )
      )}
      <p className="message" role="status">
        {foreign(value)
          ? "Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ từ tiếng Anh nhé."
          : note || "Từ của bạn bắt đầu bằng chữ cuối của từ trước."}
      </p>
    </>
  );
}

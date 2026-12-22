import { shake } from "../fx/sparks";
import { play } from "../fx/sound";
import { useState } from "react";
import Challenge from "../Challenge";
import { useKey } from "../Turn";
import { shuffle, type Card, type RoundProps } from "../game";
function Span({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [words] = useState(() => card.text.split(/\s+/));
  const [at, walk] = useState(0);
  const [cracked, crack] = useState<string>();
  const over = result !== undefined;
  const choices = (n: number) =>
    n < words.length
      ? shuffle([
          words[n],
          ...shuffle([...new Set(words.filter((w) => w !== words[n]))]).slice(
            0,
            2,
          ),
        ])
      : [];
  const [options, offer] = useState(() => choices(0));
  function lay(word?: string) {
    if (!word || over) return;
    if (word !== words[at]) {
      if (cracked) {
        play("fall");
        answer(false);
      } else {
        play("crack");
        shake(document.querySelector(".bridge"), 5);
      }
      crack(word);
      return;
    }
    walk(at + 1);
    play("knock", at * 2);
    offer(choices(at + 1));
    if (at + 1 === words.length) answer(true);
  }
  useKey((key) => lay(options[Number(key) - 1]));
  return (
    <>
      <p className="heard">{card.meaning}</p>
      <div className="bridge">
        <img
          src={
            "/characters/phuc/" +
            (over ? (result ? "happy" : "surprised") : "neutral") +
            ".webp"
          }
          alt=""
          className={result === false ? "fallen" : ""}
          style={{
            left: (at * 100) / words.length + "%",
            transform: `translateX(${(-at * 100) / words.length}%)`,
          }}
        />
        <div lang="en">
          {words.map((w, i) => (
            <b key={i} className={i < at ? "laid" : over ? "gone" : ""}>
              {i < at || over ? w : ""}
            </b>
          ))}
        </div>
      </div>
      {!over && (
        <>
          <div className="wordStrip available">
            {options.map((w) => (
              <button key={w} lang="en" onClick={() => lay(w)}>
                {w}
              </button>
            ))}
          </div>
          <p className="message" role="status">
            {cracked
              ? "“" + cracked + "” làm ván nứt. Sai lần nữa là Phúc rơi!"
              : "Chọn từ tiếp theo để đặt ván cho Phúc qua cầu."}
          </p>
        </>
      )}
    </>
  );
}
export default function Bridge(props: RoundProps) {
  return <Challenge {...props}>{(turn) => <Span {...turn} />}</Challenge>;
}

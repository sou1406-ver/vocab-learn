import { useState } from "react";
import Challenge from "../Challenge";
import { Choices } from "../kit";
import { audible } from "../ear/sound";
import { shuffle, type RoundProps } from "../game";
import type { Ask } from "../bank/asks";
import Heard from "./Heard";
type Look = "office" | "interview" | "interpreter" | "studio" | "ad";
const viOptions = (look: Look) => look === "interpreter";
function Turn({
  card,
  look,
  index,
  last,
  answer,
  result,
}: {
  card: Ask;
  look: Look;
  index: number;
  last: boolean;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [options] = useState(() => shuffle(card.options));
  const [peeked, peek] = useState(false);
  const over = result !== undefined;
  const right = card.options[0];
  const heard = (hint?: string) => (
    <Heard
      text={card.body}
      auto={look !== "studio" || index === 0}
      read={
        !hint || (over && (last || look !== "studio")) || peeked || !audible()
      }
      show={hint ? () => peek(true) : undefined}
      hint={hint}
    />
  );
  return (
    <>
      {look === "office" && (
        <div className="stage office">
          <article className="note" lang="en">
            <h2>{card.title}</h2>
            <p>{card.body}</p>
          </article>
        </div>
      )}
      {look === "ad" && (
        <article className="poster" lang="en">
          <h2>{card.title}</h2>
          <p>
            {card.body.split("___")[0]}
            <mark>{over ? right : "?"}</mark>
            {card.body.split("___")[1]}
          </p>
        </article>
      )}
      {look === "studio" && (
        <div className="stage studio">
          <div className="onair">
            <b lang="en">{card.title}</b>
            {heard("Nghe kỹ bản tin rồi trả lời 3 câu hỏi. Có thể nghe lại.")}
          </div>
        </div>
      )}
      {(look === "interview" || look === "interpreter") && (
        <div className="call talk">
          <img
            alt=""
            src={
              "/games/suspect-" +
              (look === "interview" ? 3 : (index % 4) + 1) +
              ".webp"
            }
          />
          <div>
            <b>{look === "interview" ? "Người phỏng vấn" : "Khách"}</b>
            {heard(
              look === "interview"
                ? undefined
                : "Khách đang nói tiếng Anh. Ý chính là gì?",
            )}
          </div>
        </div>
      )}
      {card.question && (
        <p className="asked" lang="en">
          {card.question}
        </p>
      )}
      <Choices
        lang={viOptions(look) ? undefined : "en"}
        options={options}
        right={right}
        answer={(ok) => answer(ok && !peeked)}
        result={result}
      />
      {result === false && !peeked && card.oops && (
        <p className="oops">{card.oops}</p>
      )}
    </>
  );
}
const quiz = (look: Look) =>
  function Quiz(props: RoundProps) {
    return (
      <Challenge {...props}>
        {({ card, index, answer, result }) => (
          <Turn
            card={card as Ask}
            look={look}
            index={index}
            last={index + 1 === props.cards.length}
            answer={answer}
            result={result}
          />
        )}
      </Challenge>
    );
  };
export const Office = quiz("office");
export const Interview = quiz("interview");
export const Interpreter = quiz("interpreter");
export const Broadcast = quiz("studio");
export const Ad = quiz("ad");

import { useState } from "react";
import Challenge from "../Challenge";
import { shuffle, type RoundProps } from "../game";
import { chains } from "../bank/mazes";
import Path from "./Path";
export default function Chain(props: RoundProps) {
  const [trails] = useState(() =>
    props.cards.map((card) => {
      const { words } = chains.find((c) => c.id === card.id)!;
      const own = words.map((w) => w.text);
      const others = chains
        .filter((c) => c.id !== card.id)
        .flatMap((c) => c.words.map((w) => w.text))
        .filter((w) => !own.includes(w));
      return {
        words,
        steps: own.slice(1, -1).map((w) => [w, ...shuffle(others).slice(0, 2)]),
      };
    }),
  );
  return (
    <Challenge {...props}>
      {({ index, answer, result }) => {
        const { words, steps } = trails[index];
        const last = words[words.length - 1];
        return (
          <>
            <h2>
              Đi <span lang="en">{words[0].text}</span> tới{" "}
              <span lang="en">{last.text}</span>
            </h2>
            <Path
              look="chain"
              start={words[0].text}
              goal={last.text}
              steps={steps}
              tip="Chọn từ liên quan tới từ ngay trước nó."
              answer={answer}
              result={result}
            />
            {result !== undefined && (
              <p className="message">
                {words.map((w) => w.text + ": " + w.meaning).join(" · ")}
              </p>
            )}
          </>
        );
      }}
    </Challenge>
  );
}

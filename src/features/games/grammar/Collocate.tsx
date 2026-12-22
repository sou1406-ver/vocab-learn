import { useState } from "react";
import Challenge from "../Challenge";
import { ClockButtons } from "../clock";
import { Choices } from "../kit";
import { shuffle, type RoundProps } from "../game";
import { collocations, verbs } from "../bank/collocations";
import { Fuse, useArcade, Veil } from "../arcade/arcade";
export default function Collocate(props: RoundProps) {
  const arcade = useArcade();
  const [rounds] = useState(() =>
    props.cards.map((c) => {
      const found = collocations.find((p) => p.id === c.id)!;
      const others = shuffle(verbs.filter((v) => v !== found.verb));
      return {
        ...found,
        options: shuffle([found.verb, ...others.slice(0, 3)]),
      };
    }),
  );
  return (
    <Challenge {...props}>
      {({ card, index, answer, result }) => (
        <>
          <div className="gameTools end">
            <ClockButtons
              clock={arcade.clock}
              label="10 giây"
              disabled={!arcade.started || result !== undefined}
            />
          </div>
          {result === undefined && (
            <Fuse clock={arcade.clock} seconds={10} end={() => answer(false)} />
          )}
          <div className="blankCard">
            <p lang="en">
              <mark>{result === undefined ? "?" : rounds[index].verb}</mark>{" "}
              {rounds[index].rest}
            </p>
            {card.meaning}
            {result === undefined && <Veil arcade={arcade} />}
          </div>
          <Choices
            lang="en"
            disabled={arcade.clock.paused}
            options={rounds[index].options}
            right={rounds[index].verb}
            answer={answer}
            result={result}
          />
        </>
      )}
    </Challenge>
  );
}

import { useState } from "react";
import Challenge from "../Challenge";
import { useKey } from "../Turn";
import { shuffle, type Card, type RoundProps } from "../game";
import { group, groups } from "../bank/groups";
function Line({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [{ tiles, odd, from }] = useState(() => {
    const [from] = shuffle(groups.filter((g) => g.id !== card.id));
    const [odd] = shuffle(from.words);
    const kin = shuffle(group(card.id).words).slice(0, 3);
    return { from, odd, tiles: shuffle([odd, ...kin]) };
  });
  const [picked, pick] = useState<string>();
  const over = result !== undefined;
  function choose(word?: string) {
    if (!word || over) return;
    pick(word);
    answer(word === odd.text);
  }
  useKey((key) => choose(tiles[Number(key) - 1]?.text));
  return (
    <>
      <h2>Từ nào không cùng nhóm?</h2>
      <div className="suspects">
        {tiles.map(({ text, meaning }) => (
          <button
            key={text}
            disabled={over}
            className={
              over && text === odd.text
                ? "right"
                : over && text === picked
                  ? "wrong"
                  : ""
            }
            onClick={() => choose(text)}
          >
            <strong lang="en">{text}</strong>
            {over && <small>{meaning}</small>}
          </button>
        ))}
      </div>
      <p className="message" role="status">
        {over
          ? `“${odd.text}” thuộc nhóm ${from.meaning}. Ba từ kia là ${card.meaning}.`
          : "Ba từ thuộc một nhóm, một từ lạc vào."}
      </p>
    </>
  );
}
export default function Odd(props: RoundProps) {
  return <Challenge {...props}>{(turn) => <Line {...turn} />}</Challenge>;
}

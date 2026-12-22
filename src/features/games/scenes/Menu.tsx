import { useState } from "react";
import Challenge from "../Challenge";
import type { Dish, Guest } from "../bank/shop";
import type { RoundProps } from "../game";
import { useKey } from "../Turn";
import Heard from "./Heard";
function Table({
  card,
  index,
  answer,
  result,
}: {
  card: Guest;
  index: number;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [picked, pick] = useState<Dish>();
  const over = result !== undefined;
  function serve(dish?: Dish) {
    if (!dish || over) return;
    pick(dish);
    answer(dish === card.pick);
  }
  useKey((key) => serve(card.dishes[Number(key) - 1]));
  return (
    <>
      <div className="call talk">
        <img alt="" src={"/games/suspect-" + ((index % 4) + 1) + ".webp"} />
        <div>
          <b>Khách</b>
          <Heard text={card.text} read />
        </div>
      </div>
      <div className="stage cafe">
        <div className="dishes" lang="en">
          {card.dishes.map((d) => (
            <button
              key={d.name}
              disabled={over}
              className={
                over
                  ? d === card.pick
                    ? "right"
                    : d === picked
                      ? "wrong"
                      : ""
                  : ""
              }
              onClick={() => serve(d)}
            >
              <strong>{d.name}</strong>
              <b>${d.price}</b>
              <small>{d.has}</small>
              {over && <small lang="vi">{d.vi}</small>}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
export default function Menu(props: RoundProps) {
  return (
    <Challenge {...props}>
      {({ card, index, answer, result }) => (
        <Table
          card={card as Guest}
          index={index}
          answer={answer}
          result={result}
        />
      )}
    </Challenge>
  );
}

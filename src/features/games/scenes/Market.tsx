import { burst } from "../fx/sparks";
import { slip as nudge } from "../fx/fx";
import { play } from "../fx/sound";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import Challenge from "../Challenge";
import { audible } from "../ear/sound";
import { bills, total, type Order } from "../bank/shop";
import type { RoundProps } from "../game";
import { Choices } from "../kit";
import Heard from "./Heard";
function Stall({
  card,
  answer,
  result,
}: {
  card: Order;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [basket, fill] = useState<Record<string, number>>({});
  const [paying, pay] = useState(false);
  const [slipped, slip] = useState(false);
  const [peeked, peek] = useState(false);
  const [options] = useState(() => bills(total(card)));
  const over = result !== undefined;
  const price = "That's " + total(card) + " dollars, please.";
  const count = Object.values(basket).reduce((a, b) => a + b, 0);
  function check() {
    const right = card.stall.every(
      (g) =>
        (basket[g.name] ?? 0) ===
        (card.wants.find((w) => w.good === g)?.count ?? 0),
    );
    if (right) {
      play("coin");
      pay(true);
    } else if (slipped) answer(false);
    else {
      slip(true);
      nudge();
    }
  }
  return (
    <>
      <Heard
        key={paying ? "pay" : "buy"}
        text={paying ? price : card.text}
        read={over || peeked || !audible()}
        show={() => peek(true)}
        hint={
          paying
            ? "Người bán đang báo giá. Hết bao nhiêu tiền?"
            : "Nghe Linh nhờ mua gì, bao nhiêu cái."
        }
      />
      <div className="stage market">
        <div className="goods">
          {card.stall.map((g) => (
            <button
              key={g.name}
              aria-label={g.name + ", trong giỏ " + (basket[g.name] ?? 0)}
              disabled={paying || over || basket[g.name] === 4}
              className={basket[g.name] ? "chosen" : ""}
              onClick={(e) => {
                fill({ ...basket, [g.name]: (basket[g.name] ?? 0) + 1 });
                play("eat", (basket[g.name] ?? 0) * 2);
                burst(e.currentTarget, 6);
              }}
            >
              <img src={"/objects/" + g.name + ".webp"} alt="" />
              {!!basket[g.name] && <b>{basket[g.name]}</b>}
            </button>
          ))}
        </div>
      </div>
      {paying ? (
        <Choices
          options={options}
          right={"$" + total(card)}
          answer={(ok) => answer(ok && !peeked)}
          result={result}
        />
      ) : (
        !over && (
          <>
            <div className="helpers">
              <button disabled={!count} onClick={() => fill({})}>
                <RotateCcw />
                Bỏ hết ra
              </button>
            </div>
            <button className="action" disabled={!count} onClick={check}>
              Đưa giỏ cho người bán
            </button>
            <p className="message" role="status">
              {slipped
                ? "Giỏ chưa đúng. Nghe lại rồi sửa, còn một lần."
                : "Chạm vào món để bỏ vào giỏ, chạm nhiều lần để lấy thêm."}
            </p>
          </>
        )
      )}
    </>
  );
}
export default function Market(props: RoundProps) {
  return (
    <Challenge {...props}>
      {({ card, answer, result }) => (
        <Stall card={card as Order} answer={answer} result={result} />
      )}
    </Challenge>
  );
}

import { useState } from "react";
import { Heart } from "lucide-react";
import Challenge from "../Challenge";
import type { Card, RoundProps } from "../game";
import { slips } from "../bank/errors";
const lives = 3;
function Line({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const { words, at, right } = slips.find((s) => s.id === card.id)!;
  const [picked, pick] = useState<number>();
  const over = result !== undefined;
  return (
    <>
      <h2>Từ nào dùng sai?</h2>
      <div className="wordStrip slips" lang="en">
        {words.map((w, i) => (
          <button
            key={i}
            disabled={over}
            className={
              over ? (i === at ? "right" : i === picked ? "wrong" : "") : ""
            }
            onClick={() => {
              pick(i);
              answer(i === at);
            }}
          >
            {w}
          </button>
        ))}
      </div>
      {over && (
        <p className="message">
          Sửa thành “<b lang="en">{right}</b>”.
        </p>
      )}
    </>
  );
}
export default function Slips(props: RoundProps) {
  return (
    <Challenge {...props} lives={lives}>
      {({ missed, ...turn }) => {
        const left = lives - missed.length - Number(turn.result === false);
        return (
          <>
            <div className="hearts" aria-label={"Còn " + left + " mạng"}>
              {Array.from({ length: lives }, (_, i) => (
                <Heart key={i} size={24} fill={i < left ? "#ff5f7c" : "none"} />
              ))}
            </div>
            <Line {...turn} />
          </>
        );
      }}
    </Challenge>
  );
}

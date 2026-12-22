import { slip } from "../fx/fx";
import { useState } from "react";
import Challenge from "../Challenge";
import { foreign, type Card, type RoundProps } from "../game";
import { frames } from "../bank/frames";
const tries = 3;
function Blank({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const { start, end, fits } = frames.find((f) => f.id === card.id)!;
  const [value, set] = useState("");
  const [tried, add] = useState<string[]>([]);
  const over = result !== undefined;
  const word = value
    .trim()
    .toLowerCase()
    .replace(/^(a|an|the) /, "");
  return (
    <>
      <div className="blankCard">
        <p lang="en">
          {start}
          <mark>{over ? (result ? word : fits[0]) : "…"}</mark>
          {end}
        </p>
        {card.meaning}
      </div>
      {over ? (
        <p className="message">
          Cũng hợp:{" "}
          <span lang="en">
            {fits
              .filter((f) => f !== word)
              .slice(0, 8)
              .join(", ")}
          </span>
          .
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!word) return;
            if (fits.includes(word)) return answer(true);
            set("");
            add([...tried, word]);
            if (tried.length + 1 === tries) answer(false);
            else slip();
          }}
        >
          <input
            className="typeBox"
            lang="en"
            autoFocus
            aria-label="Gõ một từ hợp với câu"
            placeholder="Gõ một từ…"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={value}
            onChange={(e) => set(e.target.value)}
          />
          <button className="action" disabled={!word}>
            Điền vào câu
          </button>
          <button type="button" className="peek" onClick={() => answer(false)}>
            Xem đáp án
          </button>
          <p className="message" role="status">
            {foreign(value)
              ? "Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ từ tiếng Anh nhé."
              : tried.length
                ? "“" +
                  tried[tried.length - 1] +
                  "” chưa có trong danh sách đáp án. Còn " +
                  (tries - tried.length) +
                  " lần."
                : "Có nhiều đáp án đúng. Bạn có ba lần thử."}
          </p>
        </form>
      )}
    </>
  );
}
export default function Frame(props: RoundProps) {
  return <Challenge {...props}>{(turn) => <Blank {...turn} />}</Challenge>;
}

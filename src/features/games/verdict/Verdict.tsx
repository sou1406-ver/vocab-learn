import { useState } from "react";
import Challenge from "../Challenge";
import type { RoundProps } from "../game";
import { statements } from "./deal";
export default function Verdict(props: RoundProps) {
  const [claims] = useState(() => statements(props.cards));
  return (
    <Challenge {...props}>
      {({ index, card, answer, result }) => {
        const truth = card.meaning === claims[index];
        return (
          <>
            <p className="message">
              {result === undefined
                ? "Từ và nghĩa có khớp trong tập này?"
                : truth
                  ? "Cặp này đúng nghĩa."
                  : "Cặp này không khớp."}
            </p>
            <div className="claim">
              <strong lang="en">{card.text}</strong>
              <b>{result === undefined ? "?" : truth ? "=" : "≠"}</b>
              <strong>{claims[index]}</strong>
            </div>
            <div className="decide">
              {[false, true].map((value) => (
                <button
                  disabled={result !== undefined}
                  key={String(value)}
                  data-answer={result !== undefined && value === truth}
                  onClick={() => answer(value === truth)}
                >
                  {value ? "✓ Đúng" : "✕ Sai"}
                </button>
              ))}
            </div>
          </>
        );
      }}
    </Challenge>
  );
}

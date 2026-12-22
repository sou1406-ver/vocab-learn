import { useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import Challenge from "../Challenge";
import { record } from "../best";
import { foreign, speak, type Card, type RoundProps } from "../game";
import { dialogue } from "../sentence/deal";
import { heard, words } from "./dictation";
import { audible } from "./sound";
const time = (tenths: number) =>
  (tenths / 10).toLocaleString("vi-VN") + " giây";
function Line({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const line = dialogue(card);
  const [value, set] = useState("");
  const [tried, retry] = useState<string>();
  const [note, tell] = useState("");
  const start = useRef(0);
  useEffect(() => {
    start.current = Date.now();
    speak(line);
    return () => window.speechSynthesis?.cancel();
  }, [line]);
  const seen = heard(line, tried ?? "");
  function check() {
    if (heard(line, value).exact) {
      const took = Math.round((Date.now() - start.current) / 100);
      const { fresh, old } = record(["dictate:" + card.id], took, true);
      tell(
        "Bạn gõ trong " +
          time(took) +
          (fresh
            ? ". Kỷ lục mới của câu này!"
            : ". Kỷ lục câu này: " + time(old!)),
      );
      answer(true);
    } else if (tried === undefined) retry(value);
    else answer(false);
  }
  const over = result !== undefined;
  return (
    <>
      <div className="helpers">
        <button disabled={!audible()} onClick={() => speak(line)}>
          <Volume2 />
          Nghe lại
        </button>
        <button disabled={!audible()} onClick={() => speak(line, 0.75)}>
          Chậm 0,75×
        </button>
      </div>
      {over ? (
        <p className="original">
          <span lang="en">{line}</span>
          <br />
          <small>{card.cue!.vi}</small>
        </p>
      ) : (
        <>
          <div className="gaps" lang="en">
            {words(line).map((w, i) => (
              <i key={i} className={seen.hit[i] ? "fits" : ""}>
                {seen.hit[i] ? w : "·".repeat(w.length)}
              </i>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (value.trim()) check();
            }}
          >
            <input
              className="typeBox"
              lang="en"
              autoFocus
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Gõ cả câu bạn nghe được"
              placeholder="Gõ cả câu…"
              value={value}
              onChange={(e) => set(e.target.value)}
            />
            <button className="action" disabled={!value.trim()}>
              Kiểm tra
            </button>
          </form>
          <button className="peek" onClick={() => answer(false)}>
            Xem đáp án
          </button>
        </>
      )}
      <p className="message" role="status">
        {over
          ? note
          : foreign(value)
            ? "Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ câu tiếng Anh nhé."
            : tried !== undefined
              ? "Từ hiện chữ là từ đã đúng. Bạn còn một lần sửa."
              : "Nghe rồi gõ cả câu. Không cần dấu câu hay chữ hoa."}
      </p>
    </>
  );
}
export default function Dictate(props: RoundProps) {
  return <Challenge {...props}>{(turn) => <Line {...turn} />}</Challenge>;
}

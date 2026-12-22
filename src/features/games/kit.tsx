import { useEffect, useState } from "react";
import { Lightbulb } from "lucide-react";
import { LetterSlotsInput } from "../../lib/LetterSlotsInput";
import { projectRevealed } from "../../lib/letter-slots-edit";
import { foreign, shuffle } from "./game";
import { useKey } from "./Turn";
import { slip } from "./fx/fx";
import { play } from "./fx/sound";
type Answer = {
  answer: (right: boolean) => void;
  result: boolean | undefined;
};
/** Numbered answers; the right one is marked once the turn is over. */
export function Choices({
  options,
  right,
  lang,
  disabled,
  answer,
  result,
}: Answer & {
  options: string[];
  right: string;
  lang?: "en";
  disabled?: boolean;
}) {
  const [picked, pick] = useState<string>();
  const over = result !== undefined;
  function choose(option?: string) {
    if (!option || over || disabled) return;
    pick(option);
    answer(option === right);
  }
  useKey((key) => choose(options[Number(key) - 1]));
  return (
    <div className="choices">
      {options.map((option, i) => (
        <button
          key={option}
          lang={lang}
          disabled={over || disabled}
          className={
            "radioOption " +
            (over && option === right
              ? "right"
              : over && option === picked
                ? "wrong"
                : "")
          }
          onClick={() => choose(option)}
        >
          <b>{i + 1}</b>
          {option}
        </button>
      ))}
    </div>
  );
}
/** Type a word in letter slots: two tries, and hints for a third of it. */
export function TypeWord({
  word,
  start = [],
  answer,
  result,
}: Answer & { word: string; start?: number[] }) {
  const [value, set] = useState("");
  const [hints, reveal] = useState(start);
  const [tries, miss] = useState(0);
  const typed = projectRevealed(value, word, hints);
  const spare = Math.max(1, Math.floor(word.length / 3)) + start.length;
  if (result !== undefined) return null;
  return (
    <form
      className="cloze"
      onSubmit={(e) => {
        e.preventDefault();
        if (typed.trim().toLowerCase() === word.toLowerCase()) answer(true);
        else if (tries) answer(false);
        else {
          miss(1);
          slip();
        }
      }}
    >
      <label htmlFor="word">Gõ từ tiếng Anh</label>
      <LetterSlotsInput
        id="word"
        answer={word}
        value={value}
        onChange={set}
        revealed={hints}
        graded={tries > 0}
      />
      <button className="action" disabled={typed.trim().length < word.length}>
        Kiểm tra
      </button>
      <div className="helpers">
        <button
          type="button"
          disabled={hints.length >= spare}
          onClick={() => {
            play("hint");
            reveal([
              ...hints,
              shuffle([...word].map((_, i) => i)).find(
                (i) =>
                  !hints.includes(i) &&
                  typed[i]?.toLowerCase() !== word[i].toLowerCase(),
              ) ?? 0,
            ]);
          }}
        >
          <Lightbulb />
          Hiện một chữ
        </button>
        <button type="button" onClick={() => answer(false)}>
          Xem đáp án
        </button>
      </div>
      <p className="message" role="status">
        {foreign(value)
          ? "Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ từ tiếng Anh nhé."
          : tries
            ? "Chưa đúng. Chữ viền xanh đã đúng chỗ, bạn còn một lần thử."
            : "Bạn có hai lần thử."}
      </p>
    </form>
  );
}
const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
/** On-screen letters that also listen to the real keyboard. */
export function Keyboard({
  marks,
  press,
  disabled,
  typing,
}: {
  marks: Record<string, string | undefined>;
  press: (key: string) => void;
  disabled?: boolean;
  typing?: boolean;
}) {
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (disabled || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      const onButton = (e.target as Element).closest?.("button, a");
      if (e.key === "Enter" && onButton) return;
      // Winning moves focus to "Tiếp tục"; this Enter must not press it too.
      e.preventDefault();
      if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase());
      else if (typing && ["Enter", "Backspace"].includes(e.key)) press(e.key);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const Key = (k: string, label = k, name?: string) => (
    <button
      key={k}
      aria-label={name}
      className={marks[k] ?? ""}
      disabled={disabled || (!typing && !!marks[k])}
      onClick={(e) => {
        e.currentTarget.blur();
        press(k);
      }}
    >
      {label}
    </button>
  );
  return (
    <div className="keyboard" lang="en">
      {rows.map((row, i) => (
        <div key={row}>
          {typing && i === 2 && Key("Enter", "↵", "Gửi")}
          {[...row].map((k) => Key(k))}
          {typing && i === 2 && Key("Backspace", "⌫", "Xóa")}
        </div>
      ))}
    </div>
  );
}

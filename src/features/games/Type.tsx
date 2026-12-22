import { useState, type RefObject } from "react";
import { foreign } from "./game";
import { slip } from "./fx/fx";
/** One box that never closes: `take` says whether the text hit something. */
export function TypeBox({
  box,
  take,
  disabled,
  label = "Gõ từ tiếng Anh…",
  enter,
}: {
  box?: RefObject<HTMLInputElement | null>;
  take: (text: string) => boolean;
  disabled?: boolean;
  label?: string;
  /** Judge only on Enter, for words that begin like others. */
  enter?: boolean;
}) {
  const [value, set] = useState("");
  const typed = (text: string) => text.trim().toLowerCase();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!value.trim() || disabled) return;
        if (!enter || !take(typed(value))) slip();
        set("");
      }}
    >
      <input
        ref={box}
        className="typeBox"
        lang="en"
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        readOnly={disabled}
        value={value}
        onChange={(e) =>
          set(!enter && take(typed(e.target.value)) ? "" : e.target.value)
        }
      />
      {foreign(value) && (
        <p className="message" role="status">
          Bạn đang bật bộ gõ tiếng Việt. Tắt đi để gõ từ tiếng Anh nhé.
        </p>
      )}
    </form>
  );
}

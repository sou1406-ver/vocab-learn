import { useEffect } from "react";
import { Volume2 } from "lucide-react";
import { audible } from "../ear/sound";
import { speak } from "../game";
/** Reads a text aloud, and shows it on request or once the turn is over. */
export default function Heard({
  text,
  read,
  show,
  hint,
  auto = true,
}: {
  text: string;
  read: boolean;
  /** Left out, the text is always on screen and reading it is free. */
  show?: () => void;
  hint?: string;
  auto?: boolean;
}) {
  useEffect(() => {
    if (auto) speak(text, 0.9);
    return () => window.speechSynthesis?.cancel();
  }, [text, auto]);
  return (
    <>
      <p className="heard" lang={read ? "en" : undefined}>
        {read ? text : hint}
      </p>
      <div className="helpers">
        <button disabled={!audible()} onClick={() => speak(text, 0.9)}>
          <Volume2 />
          {auto ? "Nghe lại" : "Nghe"}
        </button>
        <button disabled={!audible()} onClick={() => speak(text, 0.65)}>
          Chậm
        </button>
        {show && (
          <button disabled={read} onClick={show}>
            Xem chữ (0 điểm)
          </button>
        )}
      </div>
    </>
  );
}

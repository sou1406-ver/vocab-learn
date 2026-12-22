import { useEffect } from "react";
import { Volume2 } from "lucide-react";
import { audible } from "./ear/sound";
import { speak, type Card } from "./game";
export type Way = "meaning" | "picture" | "sound" | "gap";
export type Ask = { card: Card; way: Way; line?: Card["cue"] };
/** The same word asked in turn by meaning, picture, sound and sentence. */
export function ask(card: Card, lines: Card[] = [], first = false): Ask {
  // A new word has to show what it means before anything harder.
  if (first && card.tier === "new") return { card, way: "meaning" };
  const line =
    card.cue ?? lines.find((l) => l.text === card.text && l.cue)?.cue;
  const ways: Way[] = ["meaning", "meaning"];
  if (card.pictured) ways.push("picture", "picture");
  if (audible()) ways.push("sound");
  if (line) ways.push("gap");
  return { card, line, way: ways[Math.floor(Math.random() * ways.length)] };
}
export function Prompt({
  ask: { card, way, line },
  on,
  again = "Nghe lại từ cần bắn",
}: {
  ask: Ask;
  on: boolean;
  again?: string;
}) {
  useEffect(() => {
    if (on && way === "sound") speak(card.text);
  }, [on, way, card]);
  return (
    <div className="prompt" key={card.id + way}>
      {way === "picture" ? (
        <img src={"/objects/" + card.text + ".webp"} alt={card.meaning} />
      ) : way === "sound" ? (
        <button onClick={() => speak(card.text)}>
          <Volume2 aria-hidden="true" />
          {again}
        </button>
      ) : way === "gap" && line ? (
        <p lang="en">
          {line.before}
          <mark aria-label="chỗ trống">…</mark>
          {line.after}
          <small lang="vi">{line.vi}</small>
        </p>
      ) : (
        <h2>{card.meaning}</h2>
      )}
    </div>
  );
}

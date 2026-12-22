import type { Card } from "../game";
export function dialogue(card: Card) {
  const { before, form, after } = card.cue!;
  return before + form + after;
}

import { shuffle, type Card } from "../game";
export function dialogue(card: Card) {
  const { before, form, after } = card.cue!;
  return before + form + after;
}
export function pieces(line: string) {
  const tokens = line.trim().split(/\s+/);
  const mixed = shuffle(tokens);
  if (mixed.join(" ") === tokens.join(" ")) mixed.push(mixed.shift()!);
  return mixed;
}

export type Mark = "hit" | "near" | "miss";
/** Wordle colours; a repeated letter is only "near" as often as it is left. */
export function marks(guess: string, word: string): Mark[] {
  const left = [...word].filter((l, i) => guess[i] !== l);
  return [...guess].map((l, i) => {
    if (word[i] === l) return "hit";
    const at = left.indexOf(l);
    if (at < 0) return "miss";
    left.splice(at, 1);
    return "near";
  });
}

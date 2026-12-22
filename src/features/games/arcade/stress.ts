import type { Card } from "../game";
const vowels = /aɪ|aʊ|ɔɪ|oʊ|eɪ|[ɑæʌəɛɝɚɪiɔʊueoa]/g;
/** How many syllables the word has and which one is strong, from its IPA. */
export function beats(ipa: string) {
  const at = ipa.indexOf("ˈ");
  if (at < 0 || ipa.indexOf("ˈ", at + 1) > 0) return;
  const count = (part: string) => part.match(vowels)?.length ?? 0;
  return { size: count(ipa), strong: count(ipa.slice(0, at)) };
}
export type Measure = { card: Card; size: number; strong: number };
export const measure = (card: Card): Measure | undefined => {
  const found = card.ipa ? beats(card.ipa) : undefined;
  return found && found.size > 1 && found.size < 5
    ? { card, ...found }
    : undefined;
};

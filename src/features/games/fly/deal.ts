import { shuffle, type Card } from "../game";
import { dialogue } from "../sentence/deal";
export function flights(cards: Card[]) {
  return cards.map((card) => {
    const heard = dialogue(card)
      .toLowerCase()
      .split(/[^a-z']+/);
    const others = cards.filter((c) =>
      [c.text, c.cue!.form].every((w) => !heard.includes(w.toLowerCase())),
    );
    return shuffle([card, ...shuffle(others).slice(0, 3)]);
  });
}

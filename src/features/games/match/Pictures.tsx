import Match from "./Match";
import type { RoundProps } from "../game";
export default function Pictures({ cards, finish }: RoundProps) {
  return (
    <Match
      look="photos"
      finish={finish}
      tip="Chọn một hình, rồi chọn từ của nó."
      left={cards.map((card, i) => ({
        card,
        show: (
          <img
            src={"/objects/" + card.text + ".webp"}
            alt={"Hình " + (i + 1)}
          />
        ),
      }))}
      right={cards.map((card) => ({ card, lang: "en", show: card.text }))}
    />
  );
}

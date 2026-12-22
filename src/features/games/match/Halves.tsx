import Match from "./Match";
import type { RoundProps } from "../game";
import { dialogue } from "../sentence/deal";
import { halves } from "./deal";
export default function Halves({ cards, finish }: RoundProps) {
  const split = cards.map((card) => ({ card, parts: halves(dialogue(card)) }));
  return (
    <Match
      look="wide"
      finish={finish}
      tip="Chọn nửa đầu, rồi chọn nửa sau. Nối sai cũng ra câu buồn cười đấy."
      joke={(l, r) =>
        "“" +
        split.find((s) => s.card === l)!.parts[0] +
        " " +
        split.find((s) => s.card === r)!.parts[1] +
        "” Nghe sai sai!"
      }
      left={split.map(({ card, parts }) => ({
        card,
        show: (
          <span>
            <b lang="en">{parts[0]} …</b>
            <small>{card.cue!.vi}</small>
          </span>
        ),
      }))}
      right={split.map(({ card, parts }) => ({
        card,
        lang: "en",
        show: "… " + parts[1],
      }))}
    />
  );
}

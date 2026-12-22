import Match from "./Match";
import type { RoundProps } from "../game";
import { couple } from "../bank/opposites";
export default function Opposite({ cards, finish }: RoundProps) {
  return (
    <Match
      finish={finish}
      tip="Nhìn nhãn: tìm từ cùng nghĩa hoặc trái nghĩa ở cột bên phải."
      joke={(l, r) =>
        couple(r.id).other +
        " là “" +
        couple(r.id).otherMeaning +
        "”, không phải từ " +
        (couple(l.id).kind === "same" ? "cùng" : "trái") +
        " nghĩa với " +
        l.text +
        "."
      }
      left={cards.map((card) => ({
        card,
        show: (
          <span>
            <small className={couple(card.id).kind}>
              {couple(card.id).kind === "same" ? "Cùng nghĩa" : "Trái nghĩa"}
            </small>
            <b lang="en">{card.text}</b>
          </span>
        ),
      }))}
      right={cards.map((card) => ({
        card,
        lang: "en",
        show: couple(card.id).other,
      }))}
    />
  );
}

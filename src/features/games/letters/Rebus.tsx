import Challenge from "../Challenge";
import { TypeWord } from "../kit";
import type { RoundProps } from "../game";
export default function Rebus(props: RoundProps) {
  return (
    <Challenge {...props}>
      {({ card, answer, result }) => (
        <>
          <div className="photo">
            <img
              src={"/objects/" + card.text + ".webp"}
              alt={result === undefined ? "Hình cần đoán" : card.meaning}
            />
          </div>
          <TypeWord word={card.text} answer={answer} result={result} />
        </>
      )}
    </Challenge>
  );
}

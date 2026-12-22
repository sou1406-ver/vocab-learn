import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import Challenge from "../Challenge";
import { speak, type Card, type RoundProps } from "../game";
import { furnish, spots, type Thing } from "./objects";
const lines = [
  (x: string) => "Where's the " + x + "?",
  (x: string) => "Can you find the " + x + "?",
  (x: string) => "I need the " + x + ".",
];
function Search({
  card,
  things,
  line,
  answer,
  result,
}: {
  card: Card;
  things: Thing[];
  line: string;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [picked, pick] = useState<Thing>();
  const [shown, show] = useState(false);
  const done = result !== undefined;
  useEffect(() => {
    speak(line);
    return () => window.speechSynthesis?.cancel();
  }, [line]);
  return (
    <>
      <div className="gameTools">
        <button disabled={!window.speechSynthesis} onClick={() => speak(line)}>
          <Volume2 />
          Nghe lại
        </button>
        <button
          disabled={!window.speechSynthesis}
          onClick={() => speak(line, 0.75)}
        >
          Chậm 0,75×
        </button>
      </div>
      <p className="heard" lang={done || shown ? "en" : undefined}>
        {done || shown ? line : "Nghe Linh hỏi rồi chạm đúng đồ vật."}
      </p>
      <div className="room">
        <img src="/games/room-bg.webp" width="960" height="800" alt="" />
        {things.map((thing, i) => (
          <button
            key={thing}
            lang="en"
            aria-label={thing}
            disabled={done}
            className={
              done
                ? thing === card.text
                  ? "right"
                  : thing === picked
                    ? "wrong"
                    : "rest"
                : ""
            }
            style={{ left: spots[i][0] + "%", top: spots[i][1] + "%" }}
            onClick={() => {
              pick(thing);
              answer(thing === card.text && !shown);
            }}
          >
            <img
              src={"/objects/" + thing + ".webp"}
              alt=""
              style={{ rotate: ((i * 7) % 5) * 4 - 8 + "deg" }}
            />
          </button>
        ))}
      </div>
      {!done && (
        <button className="peek" disabled={shown} onClick={() => show(true)}>
          Xem câu hỏi · không tính điểm
        </button>
      )}
    </>
  );
}
export default function Room(props: RoundProps) {
  const [things] = useState(() => furnish(props.cards));
  return (
    <Challenge {...props}>
      {({ index, ...turn }) => (
        <Search
          {...turn}
          things={things}
          line={lines[index % lines.length](turn.card.text)}
        />
      )}
    </Challenge>
  );
}

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import Challenge from "../Challenge";
import { speak, type Card, type RoundProps } from "../game";
import { furnish, objects, spots, type Thing } from "./objects";
const lines = [
  (x: string) => "Where's the " + x + "?",
  (x: string) => "Can you find the " + x + "?",
  (x: string) => "I need the " + x + ".",
];
const colors = ["#ffda50", "#ff8850", "#76b9fb", "#beea63", "#ff98af"];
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
        <svg viewBox="0 0 360 300" aria-hidden="true">
          <path fill="#574894" d="M0 0h360v215H0z" />
          <path fill="#b9764a" d="M0 215h360v85H0z" />
          <path
            stroke="#9c5f39"
            strokeWidth="2"
            d="M0 243h360M0 271h360M70 215l-24 85M180 215v85M290 215l24 85"
          />
          <path fill="#2b2447" d="M212 22h128v92H212z" />
          <path fill="#8fd6f5" d="M220 30h52v76h-52zM280 30h52v76h-52z" />
          <circle cx="314" cy="52" r="12" fill="#ffda50" />
          <path fill="#e8d9b8" d="M8 81h178v9H8zM8 150h178v9H8z" />
          <path fill="#cd1238" d="M200 186h148v11H200z" />
          <path fill="#8f0c27" d="M212 197h11v62h-11zM325 197h11v62h-11z" />
          <ellipse cx="150" cy="272" rx="118" ry="21" fill="#50d4be" />
        </svg>
        {things.map((thing, i) => {
          const Icon = objects[thing];
          return (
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
              <Icon
                fill={colors[i % colors.length]}
                style={{ rotate: ((i * 7) % 5) * 4 - 8 + "deg" }}
              />
            </button>
          );
        })}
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

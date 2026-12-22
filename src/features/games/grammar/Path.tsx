import { slip } from "../fx/fx";
import { play } from "../fx/sound";
import { useState } from "react";
import { shuffle } from "../game";
import { useKey } from "../Turn";
/** Walks fork by fork; a first wrong turn only blocks that door. */
export default function Path({
  steps,
  look,
  start,
  goal,
  tip,
  answer,
  result,
}: {
  /** Each step lists the right word first; a single word needs no choice. */
  steps: string[][];
  look: "maze" | "chain";
  start?: string;
  goal: string;
  tip: string;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [doors] = useState(() => steps.map((s) => shuffle(s)));
  const past = (n: number) => {
    while (n < steps.length && steps[n].length === 1) n++;
    return n;
  };
  const [at, walk] = useState(() => past(0));
  const [shut, close] = useState<string>();
  const over = result !== undefined;
  function enter(word?: string) {
    if (!word || over || word === shut) return;
    if (word === steps[at][0]) {
      const next = past(at + 1);
      close(undefined);
      play("door", at * 2);
      walk(next);
      if (next === steps.length) answer(true);
    } else if (shut) answer(false);
    else {
      close(word);
      slip();
    }
  }
  useKey((key) => enter(doors[at]?.[Number(key) - 1]));
  return (
    <>
      <div className={"path " + look} lang="en">
        {start && <b className="walked">{start}</b>}
        {steps.map((s, i) => (
          <b
            key={i}
            className={
              i < at ? "walked" : over ? "late" : i === at ? "here" : ""
            }
          >
            {i < at || over ? s[0] : i === at ? "?" : "…"}
          </b>
        ))}
        <b className="goal">{goal}</b>
      </div>
      {!over && at < steps.length && (
        <div className="doors">
          {doors[at].map((word) => (
            <button
              key={word}
              lang="en"
              disabled={word === shut}
              onClick={() => enter(word)}
            >
              {word}
            </button>
          ))}
        </div>
      )}
      {!over && (
        <p className="message" role="status">
          {shut ? "“" + shut + "” là ngõ cụt. Sai lần nữa là lạc đường." : tip}
        </p>
      )}
    </>
  );
}

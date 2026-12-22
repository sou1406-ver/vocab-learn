import { useState } from "react";
import Challenge from "../Challenge";
import { shuffle, type Card, type RoundProps } from "../game";
import { family, kinds, type Kind } from "../bank/families";
const slots = Object.keys(kinds) as Kind[];
function Tree({
  card,
  answer,
  result,
}: {
  card: Card;
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const { forms } = family(card.id);
  const [tiles] = useState(() => shuffle(slots.map((k) => forms[k])));
  const [held, hold] = useState<string>();
  const [put, set] = useState<Partial<Record<Kind, string>>>({});
  const over = result !== undefined;
  const free = tiles.filter((t) => !Object.values(put).includes(t));
  return (
    <>
      <h2>Họ từ “{card.meaning}”</h2>
      <div className="wordStrip available">
        {tiles.map((t) => (
          <button
            key={t}
            lang="en"
            draggable={!over}
            disabled={over || !free.includes(t)}
            aria-pressed={held === t}
            className={held === t ? "chosen" : ""}
            onDragStart={() => hold(t)}
            onClick={() => hold(held === t ? undefined : t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="branches">
        {slots.map((kind) => {
          const word = put[kind];
          const place = () => {
            if (word && !held) set({ ...put, [kind]: undefined });
            if (held) set({ ...put, [kind]: held });
            hold(undefined);
          };
          return (
            <button
              key={kind}
              disabled={over || (!held && !word)}
              className={
                over
                  ? word === forms[kind]
                    ? "right"
                    : "wrong"
                  : held
                    ? "ready"
                    : ""
              }
              onDragOver={(e) => e.preventDefault()}
              onDrop={place}
              onClick={place}
            >
              <small>{kinds[kind]}</small>
              <strong lang="en">{over ? forms[kind] : (word ?? "…")}</strong>
            </button>
          );
        })}
      </div>
      {!over && (
        <>
          <button
            className="action"
            disabled={free.length > 0}
            onClick={() => answer(slots.every((k) => put[k] === forms[k]))}
          >
            Kiểm tra
          </button>
          <p className="message">
            {held
              ? "Chạm vào ô để đặt “" + held + "”."
              : "Chọn một từ, rồi chạm ô loại từ của nó. Kéo thả cũng được."}
          </p>
        </>
      )}
    </>
  );
}
export default function Family(props: RoundProps) {
  return <Challenge {...props}>{(turn) => <Tree {...turn} />}</Challenge>;
}

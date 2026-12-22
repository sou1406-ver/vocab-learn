import { play } from "../fx/sound";
import { useState } from "react";
import { Check, Circle } from "lucide-react";
import { names } from "../../episode/content";
import Challenge from "../Challenge";
import { foreign, speak, type RoundProps } from "../game";
import { long, uses, type Prompt } from "../bank/writing";
const least = 4;
// The friends have Vietnamese names, which are fine to type with accents.
const cast = /Giáp|Phúc|Hiền/gi;
function Page({
  card,
  look,
  answer,
  result,
}: {
  card: Prompt;
  look: "chat" | "ending";
  answer: (right: boolean) => void;
  result?: boolean;
}) {
  const [text, type] = useState("");
  const chat = look === "chat";
  const over = result !== undefined;
  const mine = text.trim();
  const goals = [
    ...card.words.map(({ forms, vi }) => ({
      label: "Có từ “" + forms[0] + "” (" + vi + ")",
      met: uses(text, forms),
    })),
    { label: "Ít nhất " + least + " từ khác nhau", met: long(text, least) },
  ];
  const ready = goals.every((g) => g.met);
  function send() {
    if (!ready || over) return;
    answer(true);
    play("send");
    speak(mine);
  }
  return (
    <>
      <div className="call talk">
        <img alt="" src={"/characters/" + card.speaker + "/neutral.webp"} />
        <div>
          <b>{chat ? names[card.speaker] : "Kết khác"}</b>
          <p lang={chat ? "en" : undefined}>{card.ask}</p>
        </div>
      </div>
      {over ? (
        <>
          {result &&
            (chat ? (
              <div className="texts" lang="en">
                <p>{mine}</p>
                <p>
                  <b>{names[card.speaker]}</b> {card.reply}
                </p>
              </div>
            ) : (
              <div className="stage finale">
                <img
                  alt={names[card.speaker]}
                  src={"/characters/" + card.speaker + "/happy.webp"}
                />
                <p lang="en">{mine}</p>
              </div>
            ))}
          <p className="message">
            {result
              ? "Web chưa sửa ngữ pháp. Bạn so câu của mình với câu mẫu ở dưới nhé."
              : "Đây là một câu mẫu. Lần sau thử viết câu của bạn."}
          </p>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            className="typeBox"
            lang="en"
            rows={2}
            maxLength={160}
            autoFocus
            aria-label={chat ? "Tin nhắn trả lời" : "Câu kết của bạn"}
            placeholder={
              chat ? "Trả lời bằng tiếng Anh…" : "Viết câu kết bằng tiếng Anh…"
            }
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={text}
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
              e.preventDefault();
              if (!e.repeat) send();
            }}
          />
          <ul className="goals">
            {goals.map(({ label, met }) => (
              <li key={label} className={met ? "met" : ""}>
                {met ? <Check aria-label="Xong" /> : <Circle aria-hidden />}
                {label}
              </li>
            ))}
          </ul>
          <button className="action" disabled={!ready}>
            {chat ? "Gửi" : "Diễn cái kết này"}
          </button>
          <button type="button" className="peek" onClick={() => answer(false)}>
            Bí rồi, xem câu mẫu
          </button>
          {foreign(text.normalize("NFC").replace(cast, "")) && (
            <p className="message" role="status">
              Có chữ có dấu trong câu. Nếu đang bật bộ gõ tiếng Việt thì tắt đi
              nhé.
            </p>
          )}
        </form>
      )}
    </>
  );
}
const write = (look: "chat" | "ending") =>
  function Write(props: RoundProps) {
    return (
      <Challenge
        {...props}
        title={(won) => (won ? "Đủ từ, đủ câu! Câu mẫu:" : "Câu mẫu:")}
      >
        {({ card, answer, result }) => (
          <Page
            card={card as Prompt}
            look={look}
            answer={answer}
            result={result}
          />
        )}
      </Challenge>
    );
  };
export const Chat = write("chat");
export const Ending = write("ending");

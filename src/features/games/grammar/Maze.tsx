import Challenge from "../Challenge";
import type { RoundProps } from "../game";
import { walks } from "../bank/mazes";
import Path from "./Path";
export default function Maze(props: RoundProps) {
  return (
    <Challenge {...props}>
      {({ card, answer, result }) => (
        <>
          <p className="heard">{card.meaning}</p>
          <Path
            look="maze"
            goal="Đích"
            tip="Chọn cửa có từ đúng ngữ pháp để đi tiếp."
            steps={walks.find((w) => w.id === card.id)!.steps}
            answer={answer}
            result={result}
          />
        </>
      )}
    </Challenge>
  );
}

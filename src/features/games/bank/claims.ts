import type { Card } from "../game";
export type Claim = Card & { truth: boolean };
// + true, - false | what really happens
const raw: Record<string, string> = {
  s0e01: `+ Linh has a new sketchbook. | Linh khoe quyển sketchbook mới.
- The little thing is orange. | Nó màu xanh lá.
+ Giáp sees something first. | Giáp nói: I think I see something.
- Linh shows her sketchbook to Phúc. | Linh bảo chưa được, bí mật.
+ Phúc wants it at home. | Phúc muốn ở nhà có một con mèo như vậy.
- Hiền thinks it is a real cat. | Hiền nói mèo đâu có màu xanh lá.
+ It does not like the name Linh gives it. | Nó không thích cái tên đó.
- They find a good name for it today. | Giáp bảo tìm tên hay sau cũng được.
+ It wants the sketchbook. | Phúc nói nó muốn quyển sketchbook.
+ The page glows at the end. | Cuối tập trang giấy phát sáng.
- It is a very big animal. | Nó bé xíu.`,
  s0e02: `- The little thing eats all day. | Nó không ăn gì cả ngày.
+ Linh gives it some water. | Linh cho nó một ít nước.
- It loves water. | Nó không muốn nước.
+ Phúc gives it fish. | Phúc nói mèo mê cá.
+ It looks at the sketchbook all the time. | Nó cứ nhìn quyển sketchbook suốt.
- It eats the paper. | Nó ăn màu, không ăn giấy.
+ The page is white after it eats. | Trang giấy trắng trơn vì nó ăn hết màu.
- Linh has a lot of time to draw. | Linh nói cần thời gian để vẽ.
+ It needs one drawing every day. | Mỗi ngày một bức.
- Hiền knows what it needs from the start. | Lúc đầu Hiền nói chịu, không biết.`,
  s0e03: `+ Linh draws a door on the wall. | Linh vẽ cánh cửa bằng phấn.
- Linh draws with a pen. | Linh vẽ bằng phấn.
- The door feels hot. | Giáp sờ thấy nó lạnh.
+ The pet jumps at the door. | Con vật nhảy vào cánh cửa.
+ There is a different world inside. | Bên trong là một thế giới khác.
- Hiền wants to go in first. | Hiền bảo dừng lại, đừng đi.
+ Giáp's headphones change. | Tai nghe của Giáp thành to và vàng chóe.
- The door stays open behind them. | Cánh cửa đóng lại phía sau họ.
+ Phúc is excited about the new world. | Phúc reo lên: Let's go!
- Their clothes stay the same. | Quần áo của họ cũng khác đi.`,
};
export const claims: Record<string, Claim[] | undefined> = Object.fromEntries(
  Object.entries(raw).map(([id, list]) => [
    id,
    list.split("\n").map((line, i) => {
      const [text, meaning] = line.slice(2).split(" | ");
      return { id: id + ":claim" + i, text, meaning, truth: line[0] === "+" };
    }),
  ]),
);

import type { Card } from "../game";
// "word meaning|partner meaning". No word appears twice across both lists.
const opposite =
  "big to|small nhỏ, hot nóng|cold lạnh, new mới|old cũ, open mở|close đóng, buy mua|sell bán, easy dễ|difficult khó, early sớm|late muộn, win thắng|lose thua, rich giàu|poor nghèo, clean sạch|dirty bẩn, strong mạnh|weak yếu, full đầy|empty trống, light nhẹ|heavy nặng, remember nhớ|forget quên, push đẩy|pull kéo, borrow mượn|lend cho mượn, arrive đến|leave rời đi, cheap rẻ|expensive đắt, before trước|after sau, love yêu|hate ghét, safe an toàn|dangerous nguy hiểm, noisy ồn ào|quiet yên tĩnh, success thành công|failure thất bại, increase tăng|decrease giảm";
const same =
  "begin bắt đầu|start bắt đầu, speak nói|talk nói chuyện, fast nhanh|quick nhanh, happy vui|glad vui mừng, shop cửa hàng|store cửa hàng, help giúp|assist hỗ trợ, choose chọn|select lựa chọn, finish hoàn thành|complete hoàn tất, sick ốm|ill bệnh, smart thông minh|clever khôn, reply hồi đáp|answer trả lời, gift quà|present món quà, trip chuyến đi|journey hành trình, ask hỏi|inquire hỏi thông tin, repair sửa chữa|fix sửa, correct đúng|right đúng, job việc làm|occupation nghề nghiệp, need cần|require đòi hỏi";
export type Pair = Card & {
  kind: "opposite" | "same";
  other: string;
  otherMeaning: string;
};
const parse = (kind: Pair["kind"], list: string): Pair[] =>
  list.split(", ").map((item) => {
    const [[text, meaning], [other, otherMeaning]] = item
      .split("|")
      .map((s) => [s.slice(0, s.indexOf(" ")), s.slice(s.indexOf(" ") + 1)]);
    return { id: "pair:" + text, text, meaning, kind, other, otherMeaning };
  });
export const couples = [...parse("opposite", opposite), ...parse("same", same)];
export const couple = (id: string) => couples.find((p) => p.id === id)!;

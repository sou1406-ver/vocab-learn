import type { Card } from "../game";
export const verbs = ["make", "do", "take", "have", "get", "go"];
// verb: phrase=nghĩa. Each phrase takes only one of the verbs above.
const raw: Record<string, string> = {
  make: "a mistake=mắc lỗi, a decision=quyết định, a phone call=gọi điện, friends=kết bạn, money=kiếm tiền, a noise=gây tiếng ồn, a plan=lên kế hoạch, progress=tiến bộ, a cake=làm bánh",
  do: "homework=làm bài tập, the dishes=rửa bát, business=làm ăn, your best=cố hết sức, the laundry=giặt đồ, research=nghiên cứu, someone a favor=giúp ai một việc",
  take: "a photo=chụp ảnh, notes=ghi chép, medicine=uống thuốc, care of=chăm sóc, place=diễn ra, part in=tham gia",
  have: "fun=vui chơi, a headache=bị đau đầu, a baby=sinh em bé, breakfast=ăn sáng",
  get: "married=kết hôn, lost=bị lạc, ready=chuẩn bị xong, angry=nổi giận, better=khá lên, up early=dậy sớm",
  go: "shopping=đi mua sắm, abroad=ra nước ngoài, fishing=đi câu cá, to bed=đi ngủ, swimming=đi bơi",
};
export type Collocation = Card & { verb: string; rest: string };
export const collocations: Collocation[] = Object.entries(raw).flatMap(
  ([verb, list]) =>
    list.split(", ").map((item) => {
      const [rest, meaning] = item.split("=");
      const text = verb + " " + rest;
      return { id: "pair:" + text, text, meaning, verb, rest };
    }),
);

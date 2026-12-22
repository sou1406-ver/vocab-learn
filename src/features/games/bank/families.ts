import type { Card } from "../game";
export const kinds = {
  noun: "Danh từ",
  verb: "Động từ",
  adj: "Tính từ",
} as const;
export type Kind = keyof typeof kinds;
// nghĩa gốc: noun | verb | adj
const raw = `thành công: success | succeed | successful
sáng tạo: creation | create | creative
quyết định: decision | decide | decisive
sản xuất: product | produce | productive
thu hút: attraction | attract | attractive
cạnh tranh: competition | compete | competitive
thông tin: information | inform | informative
khác biệt: difference | differ | different
an toàn: safety | save | safe
sức mạnh: strength | strengthen | strong
giao tiếp: communication | communicate | communicative
hoạt động: activity | act | active
hứng thú: excitement | excite | exciting
giải trí: entertainment | entertain | entertaining
niềm tin: belief | believe | believable
suy nghĩ: thought | think | thoughtful
kinh tế, tiết kiệm: economy | economize | economical
bảo vệ: protection | protect | protective
giáo dục: education | educate | educational
vui thích: enjoyment | enjoy | enjoyable
lựa chọn: selection | select | selective`;
export type Family = Card & { forms: Record<Kind, string> };
export const families: Family[] = raw.split("\n").map((line) => {
  const [meaning, forms] = line.split(": ");
  const [noun, verb, adj] = forms.split(" | ");
  return {
    id: "family:" + noun,
    text: noun + ", " + verb + ", " + adj,
    meaning,
    forms: { noun, verb, adj },
  };
});
export const family = (id: string) => families.find((f) => f.id === id)!;

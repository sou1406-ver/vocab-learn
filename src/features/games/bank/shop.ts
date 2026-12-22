import { shuffle, type Card } from "../game";
// name, plural, nghĩa; each has a picture in public/objects
export const goods = `apple|apples|quả táo
orange|oranges|quả cam
egg|eggs|quả trứng
fish|fish|con cá
potato|potatoes|củ khoai tây
tomato|tomatoes|quả cà chua
sandwich|sandwiches|bánh mì kẹp
cake|cakes|bánh ngọt
chicken|chickens|con gà
bottle|bottles|cái chai
book|books|quyển sách
cup|cups|cái cốc
hat|hats|cái mũ
flower|flowers|bông hoa
ball|balls|quả bóng
umbrella|umbrellas|cái ô
clock|clocks|cái đồng hồ
plate|plates|cái đĩa
knife|knives|con dao
fork|forks|cái nĩa
glass|glasses|cái ly
shirt|shirts|cái áo
box|boxes|cái hộp
key|keys|cái chìa khóa
lamp|lamps|cái đèn
newspaper|newspapers|tờ báo
pen|pens|cái bút
map|maps|tấm bản đồ
basket|baskets|cái giỏ
battery|batteries|cục pin`
  .split("\n")
  .map((line) => {
    const [name, many, meaning] = line.split("|");
    return { name, many, meaning };
  });
export type Good = (typeof goods)[number];
export type Tray = Record<string, number>;
/** Someone at the counter; `ok` tells whether the tray is what they want. */
export type Guest = Card & { ok: (tray: Tray) => boolean };
const numbers = ["zero", "one", "two", "three", "four"];
const phrase = (good: Good, count: number) =>
  numbers[count] + " " + (count === 1 ? good.name : good.many);
const says = [
  (it: string) => "Can I have " + it + ", please?",
  (it: string) => "I'd like " + it + ".",
  (it: string) => "Please give me " + it + ".",
  (it: string) => "I need " + it + ", please.",
];
export const shelf = () => shuffle(goods).slice(0, 8);
/** One to three kinds of things, more of them as the shifts go by. */
export function order(stall: Good[], shift: number): Guest {
  const kinds = 1 + Math.floor(Math.random() * Math.min(3, 1.6 + shift * 0.4));
  const wants = shuffle(stall)
    .slice(0, kinds)
    .map((good) => ({ good, count: 1 + Math.floor(Math.random() * 3) }));
  const list = wants.map((w) => phrase(w.good, w.count));
  const it =
    list.length > 2
      ? list.slice(0, -1).join(", ") + " and " + list.at(-1)
      : list.join(" and ");
  const text = shuffle(says)[0](it);
  return {
    id: "order:" + it,
    text,
    meaning: wants.map((w) => w.count + " " + w.good.meaning).join(", "),
    ok: (tray) =>
      stall.every(
        (g) =>
          (tray[g.name] ?? 0) === (wants.find((w) => w.good === g)?.count ?? 0),
      ),
  };
}
export const dishes = [
  {
    name: "Beef noodle soup",
    vi: "phở bò",
    price: 9,
    has: "beef, noodles, onion",
    tags: "meat onion hot noodles",
  },
  {
    name: "Chicken salad",
    vi: "salad gà",
    price: 8,
    has: "chicken, tomato, lettuce",
    tags: "meat tomato cold",
  },
  {
    name: "Tomato soup",
    vi: "súp cà chua",
    price: 5,
    has: "tomato, onion, bread",
    tags: "tomato onion hot bread",
  },
  {
    name: "Cheese sandwich",
    vi: "bánh mì kẹp phô mai",
    price: 6,
    has: "bread, cheese, tomato",
    tags: "milk tomato bread cold",
  },
  {
    name: "Grilled fish",
    vi: "cá nướng",
    price: 14,
    has: "fish, lemon, rice",
    tags: "fish hot rice",
  },
  {
    name: "Egg fried rice",
    vi: "cơm rang trứng",
    price: 7,
    has: "rice, egg, onion",
    tags: "egg onion hot rice",
  },
  {
    name: "Fruit bowl",
    vi: "bát hoa quả",
    price: 4,
    has: "apple, orange, banana",
    tags: "cold sweet",
  },
  {
    name: "Chocolate cake",
    vi: "bánh sô cô la",
    price: 5,
    has: "egg, milk, chocolate",
    tags: "egg milk cold sweet",
  },
  {
    name: "Steak and potatoes",
    vi: "bít tết khoai tây",
    price: 18,
    has: "beef, potatoes, butter",
    tags: "meat milk hot",
  },
  {
    name: "Fish burger",
    vi: "burger cá",
    price: 10,
    has: "fish, bread, cheese",
    tags: "fish bread milk hot",
  },
];
export type Dish = (typeof dishes)[number];
const is = (tag: string) => (d: Dish) => d.tags.split(" ").includes(tag);
const not = (tag: string) => (d: Dish) => !is(tag)(d);
const wishes: { text: string; vi: string; fits: (d: Dish) => boolean }[] = [
  { text: "No onion, please.", vi: "Không hành.", fits: not("onion") },
  { text: "I don't eat meat.", vi: "Tôi không ăn thịt.", fits: not("meat") },
  {
    text: "I can't have milk or cheese.",
    vi: "Tôi không dùng được sữa hay phô mai.",
    fits: not("milk"),
  },
  { text: "I don't like fish.", vi: "Tôi không thích cá.", fits: not("fish") },
  { text: "I want something hot.", vi: "Tôi muốn món nóng.", fits: is("hot") },
  {
    text: "I want something cold.",
    vi: "Tôi muốn món nguội.",
    fits: is("cold"),
  },
  {
    text: "I want something sweet.",
    vi: "Tôi muốn món ngọt.",
    fits: is("sweet"),
  },
  { text: "I'd like some rice.", vi: "Tôi muốn có cơm.", fits: is("rice") },
  {
    text: "I only have six dollars.",
    vi: "Tôi chỉ có sáu đô.",
    fits: (d) => d.price <= 6,
  },
  {
    text: "It must be under ten dollars.",
    vi: "Phải dưới mười đô.",
    fits: (d) => d.price < 10,
  },
];
/** Six dishes for one shift at the café. */
export const menu = () => shuffle(dishes).slice(0, 6);
/** Two wishes that at least one dish meets, and not every dish. */
export function guest(menu: Dish[]): Guest {
  for (;;) {
    const [a, b] = shuffle(wishes);
    const left = menu.filter((d) => a.fits(d) && b.fits(d));
    if (!left.length || left.length > 2) continue;
    return {
      id: "guest:" + a.text + b.text,
      text: a.text + " " + b.text,
      meaning: a.vi + " " + b.vi,
      ok: (tray) => left.some((d) => tray[d.name]),
    };
  }
}

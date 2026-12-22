import { shuffle, type Card } from "../game";
// name, plural, nghĩa, price; each has a picture in public/objects
export const goods = `apple|apples|quả táo|2
orange|oranges|quả cam|3
egg|eggs|quả trứng|1
fish|fish|con cá|6
potato|potatoes|củ khoai tây|1
tomato|tomatoes|quả cà chua|2
sandwich|sandwiches|bánh mì kẹp|4
cake|cakes|bánh ngọt|5
chicken|chickens|con gà|8
bottle|bottles|cái chai|3`
  .split("\n")
  .map((line) => {
    const [name, many, meaning, price] = line.split("|");
    return { name, many, meaning, price: Number(price) };
  });
export type Good = (typeof goods)[number];
export const numbers = ["zero", "one", "two", "three", "four"];
export type Order = Card & {
  stall: Good[];
  wants: { good: Good; count: number }[];
};
export const total = (order: Order) =>
  order.wants.reduce((sum, w) => sum + w.good.price * w.count, 0);
/** The price among ones that sound or look close to it. */
export function bills(price: number) {
  const near = shuffle([price + 10, price + 1, price - 1, price + 5]);
  return shuffle([price, ...near.filter((n) => n > 0).slice(0, 3)]).map(
    (n) => "$" + n,
  );
}
const phrase = (good: Good, count: number) =>
  numbers[count] + " " + (count === 1 ? good.name : good.many);
export const orders = (): Order[] =>
  Array.from({ length: 5 }, (_, i) => {
    const stall = shuffle(goods).slice(0, 6);
    const wants = shuffle(stall)
      .slice(0, 2)
      .map((good) => ({ good, count: 1 + Math.floor(Math.random() * 4) }));
    return {
      id: "order:" + i,
      text:
        "Please buy " +
        wants.map((w) => phrase(w.good, w.count)).join(" and ") +
        ".",
      meaning: wants.map((w) => w.count + " " + w.good.meaning).join(", "),
      stall,
      wants,
    };
  });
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
export type Guest = Card & { dishes: Dish[]; pick: Dish };
/** A guest with two wishes that only one of four dishes meets. */
function guest(i: number): Guest {
  for (;;) {
    const menu = shuffle(dishes).slice(0, 4);
    const [a, b] = shuffle(wishes);
    const left = menu.filter((d) => a.fits(d) && b.fits(d));
    const alone = [a, b].some((w) => menu.filter(w.fits).length < 2);
    if (left.length !== 1 || alone) continue;
    return {
      id: "guest:" + i,
      text: a.text + " " + b.text,
      meaning: a.vi + " " + b.vi,
      dishes: menu,
      pick: left[0],
    };
  }
}
export const guests = (): Guest[] => [0, 1, 2, 3, 4].map(guest);

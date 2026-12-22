import { shuffle, type Card } from "../game";
/** One changed word in an old scene. */
export type Shift = Card & { scene: string };
// [original>changed]; three changes in every scene.
const raw: Record<string, string[]> = {
  s0e01: [
    `linh: Look! I have a new [sketchbook>phone].
phuc: Cool! Can I see?
linh: Not now. It's a [secret>party].
giap: Shh. I think I see something.
hien: Where?
giap: There. A little [green>red] thing.`,
    `hien: It's like a [cat>dog]. But cats are not green.
linh: It's so [little>big]! And so cute!
phuc: I want it! I want a cat like this at [home>school].
hien: Wait. Maybe it has a family.`,
  ],
  s0e02: [
    `phuc: It doesn't [eat>sleep]. Not one thing, all day!
hien: Maybe it needs [water>money].
linh: I can give it some water!
giap: It doesn't want water. You see?
phuc: I know! Cats love [fish>rice].`,
    `giap: Not paper. Look, the page is [white>black] now. It eats the [colors>pencils].
hien: So we can help it! One drawing every [day>year].
linh: Every day?! I need time to draw!`,
  ],
  s0e03: [
    `phuc: What is it? A big box?
linh: It's a [door>window]! A big door.
hien: Is it... real?
giap: I don't know. Let me feel it.
giap: It's [cold>hot]. It feels real.
phuc: Whoa! A new [world>car]! Let's go!`,
    `hien: Stop! Don't go. We don't know the [way>song] back.
linh: The pet knows the way. Right?
hien: If we need [help>food], we come back. OK?
linh: Giáp... your headphones! They're big and [gold>small]!`,
  ],
};
export type Part = { word: string; shift?: string };
export const strange = Object.entries(raw).flatMap(([episode, scenes]) =>
  scenes.map((text, n) => {
    const id = episode + ":scene" + n;
    const cards: Shift[] = [];
    const lines = text.split("\n").map((line) => {
      const speaker = line.slice(0, line.indexOf(":"));
      const parts: Part[] = line
        .slice(speaker.length + 2)
        .split(" ")
        .map((token) => {
          const hit = /^(.*)\[(.+)>(.+)\](.*)$/.exec(token);
          if (!hit) return { word: token };
          const [, before, was, now, after] = hit;
          const card = {
            id: id + was,
            text: was,
            meaning: "bị đổi thành “" + now + "”",
            scene: id,
          };
          cards.push(card);
          return { word: before + now + after, shift: card.id };
        });
      return { speaker, parts };
    });
    return { id, episode, lines, cards };
  }),
);
/** The changes of one scene of the episode. */
export const strangeScene = (pool: Card[]) => {
  const [{ scene }] = shuffle(pool as Shift[]);
  return pool.filter((c) => (c as Shift).scene === scene);
};

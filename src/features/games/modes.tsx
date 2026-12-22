import type { ComponentType } from "react";
import type { Row } from "../../data/load";
import type { Episode } from "../../data/episode";
import { size } from "./hunt/deal";
import { dialogue } from "./sentence/deal";
import { roomCards } from "./room/objects";
import { groupCards } from "./bank/groups";
import { chains, walks } from "./bank/mazes";
import { frames } from "./bank/frames";
import { scenes, scriptCards } from "./match/deal";
import { dialogueCards, type Card, type RoundProps } from "./game";
import Hunt from "./hunt/Hunt";
import Verdict from "./verdict/Verdict";
import Cloze from "./cloze/Cloze";
import Catch from "./catch/Catch";
import Memory from "./memory/Memory";
import Spell from "./spell/Spell";
import Room from "./room/Room";
import Crossword, { crossing } from "./letters/Crossword";
import Chain from "./grammar/Chain";
import Slips from "./grammar/Slips";
import Relay from "./grammar/Relay";
import Balloon from "./arcade/Balloon";
import Belt from "./arcade/Belt";
import Snake from "./arcade/Snake";
import Tower from "./arcade/Tower";
import Tetris from "./arcade/Tetris";
import Beat from "./arcade/Beat";
import Bingo from "./arcade/Bingo";
import Bridge from "./order/Bridge";
import Wordle from "./letters/Wordle";
import Dictate from "./ear/Dictate";
import Order from "./match/Order";
import Odd from "./match/Odd";
import {
  adverts,
  broadcasts,
  interviews,
  messages,
  notices,
} from "./bank/asks";
import { routes } from "./bank/streets";
import { cases } from "./bank/suspects";
import { chats, twists } from "./bank/writing";
import Detective from "./scenes/Detective";
import Directions from "./scenes/Directions";
import Escape from "./scenes/Escape";
import Market from "./scenes/Market";
import Chat from "./scenes/Write";
import Office from "./scenes/Office";
/** What a game can draw its cards from. */
export type Source = {
  e: Episode;
  /** The words of the episode. */
  words: Card[];
  rows: Row[];
  /** Words from the whole dictionary around the player's level. */
  wide: Card[];
  /** Example sentences around that level. */
  lines: Card[];
};
export type Mode = {
  id: string;
  group: keyof typeof groupNames;
  name: string;
  pic: string;
  size: number;
  label: string;
  tip: string;
  Game: ComponentType<RoundProps>;
  /** Left out, the game plays with the words of the episode. */
  pool?: (source: Source) => Card[];
  /** Deals a whole round itself, for cards that belong together. */
  draw?: (pool: Card[]) => Card[];
  /** Games that live on inside this one. */
  was?: string[];
};
const wide = ({ wide }: Source) => wide;
/** The same words, then the example sentences. */
const withLines = ({ wide, lines }: Source) => [...wide, ...lines];
/** Known words first, then the rest of the dictionary. */
const everything = ({ wide, rows }: Source): Card[] => {
  const have = new Set(wide.map((c) => c.text));
  return [
    ...wide,
    ...rows
      .filter((r) => !r.functionWord && !have.has(r.text))
      .map(({ id, text, meaning, pos }) => ({ id, text, meaning, pos })),
  ];
};
/** Whole sentences of the episode and the dictionary, short words only. */
const phrases =
  (min: number, max: number) =>
  ({ e, lines }: Source): Card[] => {
    const seen = new Set<string>();
    return [
      ...scriptCards(e, min, max),
      ...lines.map(({ id, sentence }, i) => ({
        id: id + ":" + i,
        text: sentence!.en,
        meaning: sentence!.vi,
      })),
    ].filter(({ text }) => {
      const tokens = text.split(" ");
      const fits =
        !seen.has(text) &&
        tokens.length >= min &&
        tokens.length <= max &&
        tokens.every((t) => t.length <= 10);
      seen.add(text);
      return fits;
    });
  };
const lines = ({ e, words }: Source) => dialogueCards(e, words);
const sentences = (source: Source) =>
  lines(source).filter((c) => {
    const count = dialogue(c).split(/\s+/).length;
    return count >= 3 && count <= 10;
  });
/** Episode words, with their line of dialogue when there is one. */
const withCues = (source: Source) => {
  const cued = lines(source);
  return source.words.map((c) => cued.find((l) => l.id === c.id) ?? c);
};
const plainWords = (rows: Row[]) =>
  rows
    .filter((r) => /^[a-z]{3,9}$/.test(r.text) && !r.functionWord)
    .map(({ id, text, meaning }) => ({ id, text, meaning }));
/** Lines short enough to hide in the spare letters of a word hunt. */
const secrets = (e: Episode) =>
  e.script.flatMap((l) =>
    "en" in l && l.speaker !== "pet" && l.en.length > 8 && l.en.length < 32
      ? [l]
      : [],
  );
/** Main games are each played in a way no other one is. */
export const groupNames = {
  main: "Trò chính",
  fast: "Nhanh tay",
  ears: "Luyện nghe",
  letters: "Đố chữ",
  story: "Đọc và nhập vai",
};
export const modes: Mode[] = [
  {
    id: "cloze",
    group: "story",
    name: "Hồi tưởng",
    pic: "phuc",
    size: 4,
    label: "3 mạng",
    tip: "Đọc trang giấy trước khi nó cháy, rồi gõ lại từng từ đã mất.",
    Game: Cloze,
    pool: ({ e, lines }) => [
      ...scriptCards(e, 3, 9).map((c) => ({ ...c, id: "script:" + c.id })),
      ...lines.filter((c) => c.sentence!.en.split(" ").length <= 9),
      ...frames,
    ],
    was: ["noise", "frame"],
  },
  {
    id: "room",
    group: "ears",
    pool: ({ rows }) => roomCards(rows),
    name: "Truy tìm",
    pic: "linh",
    size: 6,
    label: "6 đồ vật",
    tip: "Nghe câu hỏi, tìm đúng đồ vật trong căn phòng bừa bộn.",
    Game: Room,
  },
  {
    id: "catch",
    group: "fast",
    name: "Mực hứng từ",
    pic: "pet",
    size: 8,
    label: "3 mạng",
    tip: "Lái Mực chạy dưới mưa từ. Hứng từ đúng yêu cầu, né từ sai.",
    Game: Catch,
    pool: wide,
    was: ["mole"],
  },
  {
    id: "memory",
    group: "main",
    name: "Lật cặp",
    pic: "linh",
    size: 6,
    label: "Nhớ vị trí",
    tip: "Lật tìm cặp: từ với nghĩa, hình, trái nghĩa, nửa câu. Lật sai nhiều là hết năng lượng.",
    Game: Memory,
    pool: withLines,
    was: ["cards", "opposite", "halves"],
  },
  {
    id: "spell",
    group: "letters",
    name: "Xếp chữ",
    pic: "giap",
    size: 5,
    label: "Đua giờ",
    tip: "Một bát chữ giấu nhiều từ. Ghép ra càng nhiều từ càng được thêm giờ.",
    Game: Spell,
    pool: everything,
  },
  {
    id: "verdict",
    group: "fast",
    name: "Đúng hay sai",
    pic: "phuc",
    size: 8,
    label: "Đua giờ",
    tip: "Quẹt đúng hoặc sai thật nhanh. Đúng được thêm giờ, sai mất giờ, hết giờ là hết ván.",
    Game: Verdict,
    pool: wide,
    was: ["collocate"],
  },
  {
    id: "hunt",
    group: "letters",
    pool: ({ e, words }) =>
      words
        .filter((c) => c.text.length >= 3 && c.text.length <= size)
        .map((c) => ({ ...c, lines: secrets(e) })),
    name: "Săn chữ",
    pic: "hien",
    size: 5,
    label: "5 từ",
    tip: "Tìm từ ẩn trong bảng chữ. Chữ thừa ghép thành câu bí mật.",
    Game: Hunt,
  },
  {
    id: "wordle",
    group: "main",
    name: "Wordle từ vựng",
    pic: "giap",
    size: 2,
    label: "Suy luận chữ",
    tip: "Đoán từ trong 6 lần, xong từ này tới từ dài hơn. Màu ô cho biết chữ nào đúng.",
    Game: Wordle,
    pool: wide,
    was: ["gate"],
  },
  {
    id: "dictate",
    group: "ears",
    name: "Nghe chép nhanh",
    pic: "hien",
    size: 4,
    label: "4 câu",
    tip: "Nghe một câu thoại, gõ lại cả câu. Mỗi câu có kỷ lục riêng.",
    Game: Dictate,
    pool: sentences,
  },
  {
    id: "order",
    group: "story",
    name: "Xếp lại hội thoại",
    pic: "linh",
    size: 3,
    label: "3 đoạn",
    tip: "Các câu thoại bị xáo. Xếp lại đúng thứ tự trong tập.",
    Game: Order,
    pool: ({ e }) => scenes(e),
  },
  {
    id: "odd",
    group: "main",
    name: "Bốn nhóm bí ẩn",
    pic: "giap",
    size: 6,
    label: "Phân nhóm",
    tip: "16 từ giấu 4 nhóm. Tìm từng nhóm 4 từ, coi chừng từ gài bẫy.",
    Game: Odd,
    pool: everything,
  },
  {
    id: "balloon",
    group: "fast",
    name: "Bắn bóng bay",
    pic: "phuc",
    size: 8,
    label: "90 giây",
    tip: "Bóng bay lên không ngừng. Đọc nghĩa, nhìn hình hoặc nghe rồi bắn đúng quả.",
    Game: Balloon,
    pool: wide,
    was: ["fly", "listen"],
  },
  {
    id: "belt",
    group: "fast",
    name: "Băng chuyền",
    pic: "linh",
    size: 9,
    label: "3 mạng",
    tip: "Thùng hàng chạy tới liên tục. Phân loại theo nhóm, theo từ loại, rồi theo thì.",
    Game: Belt,
    pool: () => groupCards,
    was: ["family", "tense"],
  },
  {
    id: "snake",
    group: "main",
    name: "Rắn săn chữ",
    pic: "pet",
    size: 4,
    label: "Lái và đánh vần",
    tip: "Các chữ nằm sẵn trên sân. Tính đường cho rắn ăn đúng thứ tự, đừng cắn đuôi hay ăn nhầm chữ.",
    Game: Snake,
    pool: wide,
  },
  {
    id: "tower",
    group: "main",
    name: "Thủ thành",
    pic: "giap",
    size: 9,
    label: "Gõ từ",
    tip: "Quái kéo vào từ ba làn, cuối đợt có trùm. Gõ từ của con nào thì bắn con đó.",
    Game: Tower,
    pool: wide,
    was: ["rain", "boss", "rebus"],
  },
  {
    id: "tetris",
    group: "fast",
    name: "Tetris câu",
    pic: "giap",
    size: 4,
    label: "Chơi tới khi đầy",
    tip: "Xếp khối ăn hàng như Tetris thật, nhưng phải chọn đúng từ tiếp theo của câu mới có khối.",
    Game: Tetris,
    pool: phrases(3, 7),
  },
  {
    id: "beat",
    group: "fast",
    name: "Nhịp phách",
    pic: "phuc",
    size: 6,
    label: "4 mạng",
    tip: "Gõ trống theo từng tiếng của từ: tiếng nhấn gõ mạnh, tiếng khác gõ nhẹ.",
    Game: Beat,
    pool: wide,
  },
  {
    id: "bridge",
    group: "main",
    name: "Xây cầu",
    pic: "phuc",
    size: 4,
    label: "Ráp câu",
    tip: "Phúc chạy không dừng. Ghép cả câu từ đống ván trước khi Phúc tới, coi chừng ván gãy.",
    Game: Bridge,
    pool: (source) => [...phrases(4, 8)(source), ...walks],
    was: ["sentence", "maze"],
  },
  {
    id: "bingo",
    group: "ears",
    name: "Bingo nghe",
    pic: "hien",
    size: 8,
    label: "3 mạng",
    tip: "Mỗi lượt gọi hai từ, bạn chỉ lấy một. Tính sao cho đủ hàng trước Phúc.",
    Game: Bingo,
    pool: wide,
  },
  {
    id: "crossword",
    group: "letters",
    name: "Ô chữ",
    pic: "hien",
    size: 5,
    label: "5 từ",
    tip: "Giải ô chữ từ các từ trong tập, gợi ý bằng lời thoại.",
    Game: Crossword,
    draw: (pool) => crossing(pool, 5),
    pool: withCues,
  },
  {
    id: "chain",
    group: "letters",
    name: "Chuỗi liên tưởng",
    pic: "linh",
    size: 4,
    label: "4 chuỗi",
    tip: "Đi từ từ này tới từ kia qua các từ có liên quan.",
    Game: Chain,
    pool: () => chains,
  },
  {
    id: "error",
    group: "main",
    name: "Săn lỗi sai",
    pic: "giap",
    size: 8,
    label: "Soát lỗi",
    tip: "Các câu trôi qua không ngừng. Chạm vào từ dùng sai trước khi câu trôi mất.",
    Game: Slips,
    pool: ({ e, wide, lines }) => [
      { id: e.id + ":page", text: "", meaning: "" },
      ...lines,
      ...wide,
    ],
    was: ["shift"],
  },
  {
    id: "relay",
    group: "letters",
    name: "Ném bom từ",
    pic: "phuc",
    size: 6,
    label: "3 mạng",
    tip: "Nối từ bằng chữ cuối hoặc kể từ theo chủ đề để ném bom sang đối thủ trước khi nó nổ.",
    Game: Relay,
    pool: ({ rows }) => plainWords(rows),
    was: ["sprint"],
  },
  {
    id: "directions",
    group: "ears",
    name: "Chỉ đường",
    pic: "linh",
    size: 4,
    label: "4 lối đi",
    tip: "Nghe chỉ đường tiếng Anh, đưa Linh đi đúng lối trên bản đồ.",
    Game: Directions,
    draw: routes,
  },
  {
    id: "escape",
    group: "story",
    name: "Thoát phòng",
    pic: "phuc",
    size: 6,
    label: "Đua giờ",
    tip: "Giải bàn, tranh, kệ để lấy ba con số, đọc tờ giấy trên cửa rồi bấm mã. Hết phòng này tới phòng khác.",
    Game: Escape,
    pool: wide,
    was: ["safe"],
  },
  {
    id: "detective",
    group: "story",
    name: "Thám tử",
    pic: "giap",
    size: 4,
    label: "4 vụ án",
    tip: "Đọc manh mối tiếng Anh, loại dần nghi phạm, chỉ ra thủ phạm.",
    Game: Detective,
    draw: cases,
  },
  {
    id: "market",
    group: "main",
    name: "Quầy đông khách",
    pic: "linh",
    size: 6,
    label: "Phục vụ khách",
    tip: "Khách đứng chờ và gọi món bằng tiếng Anh. Lấy đúng đồ, phục vụ người sắp bỏ đi trước.",
    Game: Market,
    pool: ({ words }) => words,
    was: ["menu"],
  },
  {
    id: "office",
    group: "story",
    name: "Thư ký xếp lịch",
    pic: "hien",
    size: 8,
    label: "3 mạng",
    tip: "Đọc thư công việc rồi đặt, dời, hủy lịch trên bảng. Thỉnh thoảng có người tới hỏi.",
    Game: Office,
    pool: () => [
      ...notices,
      ...interviews,
      ...messages,
      ...adverts,
      ...broadcasts,
    ],
    was: ["interview", "interpreter", "broadcast", "ad"],
  },
  {
    id: "chat",
    group: "story",
    name: "Nhắn tin",
    pic: "hien",
    size: 4,
    label: "Không giới hạn",
    tip: "Bạn bè nhắn liên tục, trả lời bằng câu của mình với từ được yêu cầu.",
    Game: Chat,
    pool: ({ e, wide, lines }) => [
      ...chats,
      ...(twists[e.id] ?? []),
      ...lines,
      ...wide,
    ],
    was: ["ending"],
  },
];
/** The daily and the random game come from these. */
export const mains = modes.filter((m) => m.group === "main");

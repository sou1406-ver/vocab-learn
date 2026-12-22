import type { ComponentType } from "react";
import type { Row } from "../../data/load";
import { words as pictured } from "../../data/pictures";
import type { Episode } from "../../data/episode";
import { size } from "./hunt/deal";
import { dialogue } from "./sentence/deal";
import { roomCards } from "./room/objects";
import { groupCards, topicWords } from "./bank/groups";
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
import Frame from "./grammar/Frame";
import Balloon from "./arcade/Balloon";
import Belt from "./arcade/Belt";
import Snake from "./arcade/Snake";
import Tower from "./arcade/Tower";
import Tetris from "./arcade/Tetris";
import Beat from "./arcade/Beat";
import Sprint from "./arcade/Sprint";
import Bingo from "./arcade/Bingo";
import Bridge from "./order/Bridge";
import Wordle from "./letters/Wordle";
import Safe from "./letters/Safe";
import Noise from "./ear/Noise";
import Dictate from "./ear/Dictate";
import Order from "./match/Order";
import Odd from "./match/Odd";
import { adverts, broadcast, interviews, messages, notices } from "./bank/asks";
import { escapeRoom, riddles } from "./bank/riddles";
import { guests, orders } from "./bank/shop";
import { routes } from "./bank/streets";
import { cases } from "./bank/suspects";
import { chats, twists } from "./bank/writing";
import Detective from "./scenes/Detective";
import Directions from "./scenes/Directions";
import Escape from "./scenes/Escape";
import Market from "./scenes/Market";
import Menu from "./scenes/Menu";
import { Chat, Ending } from "./scenes/Write";
import { Ad, Broadcast, Interpreter, Interview, Office } from "./scenes/Quiz";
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
export const groupNames = {
  reflex: "Phản xạ",
  speed: "Tốc độ",
  letters: "Giải đố chữ",
  build: "Ghép và xếp",
  explore: "Khám phá",
  role: "Nhập vai",
  infer: "Suy luận",
  duel: "Đối kháng",
  story: "Truyện",
};
const lines = ({ e, words }: Source) => dialogueCards(e, words);
const sentences = (source: Source) =>
  lines(source).filter((c) => {
    const count = dialogue(c).split(/\s+/).length;
    return count >= 3 && count <= 10;
  });
const pictureCards = (rows: Row[]) =>
  rows
    .filter((r) => r.pos === "n" && pictured.has(r.text))
    .map(({ id, text, meaning }) => ({ id, text, meaning }));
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
export const modes: Mode[] = [
  {
    id: "cloze",
    group: "story",
    pool: lines,
    name: "Hồi tưởng",
    pic: "phuc",
    size: 5,
    label: "5 câu",
    tip: "Nghe lại lời thoại, gõ từ còn thiếu trước khi hết giờ.",
    Game: Cloze,
  },
  {
    id: "room",
    group: "explore",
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
    group: "reflex",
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
    group: "build",
    name: "Lật cặp",
    pic: "linh",
    size: 6,
    label: "Bàn lớn dần",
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
    group: "speed",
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
    group: "letters",
    name: "Wordle từ vựng",
    pic: "giap",
    size: 2,
    label: "3 mạng",
    tip: "Đoán từ trong 6 lần, xong từ này tới từ dài hơn. Màu ô cho biết chữ nào đúng.",
    Game: Wordle,
    pool: wide,
    was: ["gate"],
  },
  {
    id: "safe",
    group: "letters",
    name: "Mở két",
    pic: "giap",
    size: 3,
    label: "3 khóa",
    tip: "Gõ đúng ba từ từ chữ cái đầu và nghĩa để mở két.",
    Game: Safe,
  },
  {
    id: "noise",
    group: "infer",
    name: "Điện thoại rè",
    pic: "hien",
    size: 5,
    label: "5 câu",
    tip: "Tiếng rè che mất một từ. Nghe phần còn lại rồi đoán.",
    Game: Noise,
    pool: lines,
  },
  {
    id: "dictate",
    group: "speed",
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
    group: "build",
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
    group: "build",
    name: "Bốn nhóm bí ẩn",
    pic: "giap",
    size: 6,
    label: "4 mạng",
    tip: "16 từ giấu 4 nhóm. Tìm từng nhóm 4 từ, coi chừng từ gài bẫy.",
    Game: Odd,
    pool: everything,
  },
  {
    id: "balloon",
    group: "reflex",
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
    group: "reflex",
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
    group: "reflex",
    name: "Rắn săn chữ",
    pic: "pet",
    size: 4,
    label: "3 mạng",
    tip: "Lái rắn ăn chữ cái đúng thứ tự. Xong một từ là tới từ kế, rắn càng lúc càng nhanh.",
    Game: Snake,
    pool: wide,
  },
  {
    id: "tower",
    group: "reflex",
    name: "Thủ thành",
    pic: "giap",
    size: 9,
    label: "3 mạng",
    tip: "Quái kéo vào từ ba làn, cuối đợt có trùm. Gõ từ của con nào thì bắn con đó.",
    Game: Tower,
    pool: wide,
    was: ["rain", "boss", "rebus"],
  },
  {
    id: "tetris",
    group: "reflex",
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
    group: "speed",
    name: "Nhịp phách",
    pic: "phuc",
    size: 6,
    label: "4 mạng",
    tip: "Gõ trống theo từng tiếng của từ: tiếng nhấn gõ mạnh, tiếng khác gõ nhẹ.",
    Game: Beat,
    pool: wide,
  },
  {
    id: "sprint",
    group: "speed",
    name: "30 giây chủ đề",
    pic: "hien",
    size: 8,
    label: "30 giây",
    tip: "Gõ càng nhiều từ thuộc chủ đề càng tốt.",
    Game: Sprint,
    draw: topicWords,
  },
  {
    id: "bridge",
    group: "build",
    name: "Xây cầu",
    pic: "phuc",
    size: 4,
    label: "3 mạng",
    tip: "Phúc chạy không dừng. Chọn từ đúng để lát ván trước chân, chậm là rơi.",
    Game: Bridge,
    pool: (source) => [...phrases(4, 8)(source), ...walks],
    was: ["sentence", "maze"],
  },
  {
    id: "bingo",
    group: "duel",
    name: "Bingo nghe",
    pic: "hien",
    size: 16,
    label: "Bảng 4×4",
    tip: "Nghe từ, đánh dấu ô. Đủ một hàng trước Phúc là thắng.",
    Game: Bingo,
    pool: ({ rows }) => pictureCards(rows),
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
    group: "explore",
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
    group: "infer",
    name: "Săn lỗi sai",
    pic: "giap",
    size: 8,
    label: "3 mạng",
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
    group: "duel",
    name: "Nối chuỗi từ",
    pic: "phuc",
    size: 8,
    label: "8 lượt",
    tip: "Đấu với Phúc: gõ từ bắt đầu bằng chữ cuối của từ trước.",
    Game: Relay,
    pool: ({ rows }) => plainWords(rows),
  },
  {
    id: "frame",
    group: "story",
    name: "Câu khung",
    pic: "linh",
    size: 5,
    label: "5 câu",
    tip: "Gõ một từ hợp với câu. Có nhiều đáp án đúng.",
    Game: Frame,
    pool: () => frames,
  },
  {
    id: "directions",
    group: "explore",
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
    group: "explore",
    name: "Thoát phòng",
    pic: "phuc",
    size: 4,
    label: "4 câu đố",
    tip: "Giải câu đố tiếng Anh giấu trong phòng để mở cửa.",
    Game: Escape,
    pool: () => riddles,
    draw: escapeRoom,
  },
  {
    id: "detective",
    group: "infer",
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
    group: "role",
    name: "Đi chợ",
    pic: "linh",
    size: 5,
    label: "5 lần mua",
    tip: "Nghe cần mua gì, bỏ đúng vào giỏ, rồi nghe giá để trả tiền.",
    Game: Market,
    draw: orders,
  },
  {
    id: "menu",
    group: "role",
    name: "Gọi món",
    pic: "phuc",
    size: 5,
    label: "5 khách",
    tip: "Nghe khách muốn gì, đọc thực đơn, chọn món hợp nhất.",
    Game: Menu,
    draw: guests,
  },
  {
    id: "office",
    group: "role",
    name: "Bảng tin văn phòng",
    pic: "hien",
    size: 5,
    label: "5 thông báo",
    tip: "Đọc thông báo và email ở văn phòng rồi trả lời.",
    Game: Office,
    pool: () => notices,
  },
  {
    id: "interview",
    group: "role",
    name: "Phỏng vấn",
    pic: "giap",
    size: 5,
    label: "5 câu hỏi",
    tip: "Nghe câu hỏi phỏng vấn, chọn câu trả lời hợp lý.",
    Game: Interview,
    pool: () => interviews,
  },
  {
    id: "interpreter",
    group: "role",
    name: "Phiên dịch viên",
    pic: "hien",
    size: 5,
    label: "5 lượt khách",
    tip: "Nghe khách nước ngoài nói, chọn ý chính bằng tiếng Việt.",
    Game: Interpreter,
    pool: () => messages,
  },
  {
    id: "broadcast",
    group: "role",
    name: "Đài phát thanh",
    pic: "phuc",
    size: 3,
    label: "3 câu hỏi",
    tip: "Nghe một bản tin ngắn rồi trả lời 3 câu hỏi.",
    Game: Broadcast,
    draw: broadcast,
  },
  {
    id: "ad",
    group: "story",
    name: "Quảng cáo khuyết từ",
    pic: "linh",
    size: 5,
    label: "5 biển",
    tip: "Biển báo và quảng cáo bị mất một từ. Chọn từ điền vào.",
    Game: Ad,
    pool: () => adverts,
  },
  {
    id: "chat",
    group: "story",
    name: "Nhắn tin",
    pic: "hien",
    size: 4,
    label: "4 tin nhắn",
    tip: "Bạn bè nhắn tin, trả lời bằng một câu ngắn có từ cho sẵn.",
    Game: Chat,
    pool: () => chats,
  },
  {
    id: "ending",
    group: "story",
    name: "Viết kết khác",
    pic: "linh",
    size: 3,
    label: "3 cái kết",
    tip: "Viết một câu kết khác cho tập, rồi xem nhân vật diễn lại.",
    Game: Ending,
    pool: ({ e }) => twists[e.id] ?? [],
  },
];

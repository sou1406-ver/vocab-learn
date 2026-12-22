import type { ComponentType } from "react";
import type { Row } from "../../data/load";
import { words as pictured } from "../../data/pictures";
import type { Episode } from "../../data/episode";
import { size } from "./hunt/deal";
import { dialogue } from "./sentence/deal";
import { roomCards } from "./room/objects";
import { groupCards, mixedWords, topicWords } from "./bank/groups";
import { chains, walks } from "./bank/mazes";
import { claims } from "./bank/claims";
import { collocations } from "./bank/collocations";
import { families } from "./bank/families";
import { frames } from "./bank/frames";
import { slips } from "./bank/errors";
import { timeline } from "./bank/tenses";
import { couples } from "./bank/opposites";
import { scenes, scriptCards } from "./match/deal";
import { dialogueCards, type Card, type RoundProps } from "./game";
import Hunt from "./hunt/Hunt";
import Verdict from "./verdict/Verdict";
import Sentence from "./sentence/Sentence";
import Cloze from "./cloze/Cloze";
import Catch from "./catch/Catch";
import Memory from "./memory/Memory";
import Spell from "./spell/Spell";
import Rain from "./rain/Rain";
import Room from "./room/Room";
import Collocate from "./grammar/Collocate";
import Family from "./grammar/Family";
import Crossword, { crossing } from "./letters/Crossword";
import Tense from "./grammar/Tense";
import Maze from "./grammar/Maze";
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
import Boss from "./arcade/Boss";
import Bingo from "./arcade/Bingo";
import Bridge from "./order/Bridge";
import Wordle from "./letters/Wordle";
import Gate from "./letters/Gate";
import Safe from "./letters/Safe";
import Rebus from "./letters/Rebus";
import Noise from "./ear/Noise";
import Dictate from "./ear/Dictate";
import Halves from "./match/Halves";
import Order from "./match/Order";
import Pictures from "./match/Pictures";
import Odd from "./match/Odd";
import Opposite from "./match/Opposite";
import { adverts, broadcast, interviews, messages, notices } from "./bank/asks";
import { escapeRoom, riddles } from "./bank/riddles";
import { strange, strangeScene } from "./bank/shifts";
import { guests, orders } from "./bank/shop";
import { routes } from "./bank/streets";
import { cases } from "./bank/suspects";
import { chats, twists } from "./bank/writing";
import Detective from "./scenes/Detective";
import Directions from "./scenes/Directions";
import Escape from "./scenes/Escape";
import Market from "./scenes/Market";
import Menu from "./scenes/Menu";
import Shift from "./scenes/Shift";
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
  /** Fewest moves win, so there is no score to reach. */
  moves?: boolean;
  /** Games that live on inside this one. */
  was?: string[];
};
const wide = ({ wide }: Source) => wide;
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
    id: "rain",
    group: "reflex",
    name: "Mưa chữ",
    pic: "pet",
    size: 8,
    label: "8 từ",
    tip: "Nghĩa rơi xuống, gõ từ tiếng Anh trước khi chạm đáy.",
    Game: Rain,
  },
  {
    id: "sentence",
    group: "build",
    pool: sentences,
    name: "Ráp câu thoại",
    pic: "linh",
    size: 4,
    label: "4 câu",
    tip: "Ghép các từ theo đúng thứ tự trong lời thoại gốc.",
    Game: Sentence,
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
    moves: true,
    group: "build",
    name: "Lật cặp",
    pic: "linh",
    size: 4,
    label: "4 cặp",
    tip: "Lật hai thẻ để ghép từ với nghĩa tiếng Việt.",
    Game: Memory,
  },
  {
    id: "spell",
    group: "letters",
    name: "Xếp chữ",
    pic: "giap",
    size: 5,
    label: "5 từ",
    tip: "Ghép chữ thành từ. Bí thì nghe hoặc mở gợi ý.",
    Game: Spell,
  },
  {
    id: "verdict",
    group: "speed",
    name: "Đúng hay sai",
    pic: "phuc",
    size: 8,
    label: "8 lượt",
    tip: "Đọc câu về tập đã xem, quẹt đúng hoặc sai trước khi hết giờ.",
    pool: ({ e, words }) => claims[e.id] ?? words,
    Game: Verdict,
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
    label: "2 từ",
    tip: "Đoán từ trong 6 lần. Màu ô cho biết chữ nào đúng, đúng chỗ hay chưa.",
    Game: Wordle,
    pool: ({ words }) =>
      words.filter((c) => c.text.length >= 3 && c.text.length <= 8),
  },
  {
    id: "gate",
    group: "letters",
    name: "Cánh cổng vũ trụ",
    pic: "phuc",
    size: 5,
    label: "5 từ",
    tip: "Đoán từng chữ cái của từ trước khi cổng khép lại.",
    Game: Gate,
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
    id: "rebus",
    group: "letters",
    name: "Đuổi hình bắt chữ",
    pic: "linh",
    size: 6,
    label: "6 hình",
    tip: "Nhìn hình, gõ tên đồ vật bằng tiếng Anh.",
    Game: Rebus,
    pool: ({ rows }) => pictureCards(rows),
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
    id: "halves",
    group: "build",
    name: "Ghép nửa câu",
    pic: "phuc",
    size: 4,
    label: "4 câu",
    tip: "Nối nửa đầu với nửa sau của câu thoại.",
    Game: Halves,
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
    id: "cards",
    group: "build",
    name: "Thẻ ảnh",
    pic: "linh",
    size: 6,
    label: "6 cặp",
    tip: "Ghép hình đồ vật với từ tiếng Anh.",
    Game: Pictures,
    pool: ({ rows }) => pictureCards(rows),
  },
  {
    id: "odd",
    group: "build",
    name: "Kẻ lạ mặt",
    pic: "giap",
    size: 6,
    label: "6 lượt",
    tip: "Bốn từ, một từ không cùng nhóm. Tìm ra nó.",
    Game: Odd,
    pool: () => groupCards,
  },
  {
    id: "opposite",
    group: "build",
    name: "Đồng nghĩa, trái nghĩa",
    pic: "hien",
    size: 6,
    label: "6 cặp",
    tip: "Ghép các từ cùng nghĩa hoặc ngược nghĩa.",
    Game: Opposite,
    pool: () => couples,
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
    label: "9 từ",
    tip: "Từ trôi trên băng chuyền. Bỏ vào đúng thùng trước khi hết băng.",
    Game: Belt,
    draw: mixedWords,
  },
  {
    id: "snake",
    group: "reflex",
    name: "Rắn săn chữ",
    pic: "pet",
    size: 4,
    label: "4 từ",
    tip: "Lái rắn ăn chữ cái theo đúng thứ tự của từ. Ăn nhầm là thua.",
    Game: Snake,
  },
  {
    id: "tower",
    group: "reflex",
    name: "Thủ thành",
    pic: "giap",
    size: 9,
    label: "3 đợt",
    tip: "Quái mang nghĩa tiến vào. Gõ đúng từ để bắn hạ.",
    Game: Tower,
  },
  {
    id: "tetris",
    group: "reflex",
    name: "Tetris câu",
    pic: "giap",
    size: 4,
    label: "Chơi tới khi đầy",
    tip: "Khối từ rơi. Xếp mỗi hàng thành một câu thì hàng nổ, xếp sai thì thành đá.",
    Game: Tetris,
    pool: phrases(3, 5),
  },
  {
    id: "beat",
    group: "speed",
    name: "Nhịp phách",
    pic: "phuc",
    size: 6,
    label: "6 từ",
    tip: "Nghe một từ, bấm đúng lúc nó hiện lên theo nhịp trống.",
    Game: Beat,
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
    label: "4 cầu",
    tip: "Mỗi từ đúng thứ tự là một tấm ván. Sai thì Phúc rơi.",
    Game: Bridge,
    pool: ({ e }) => scriptCards(e, 4, 8),
  },
  {
    id: "boss",
    group: "duel",
    name: "Đánh trùm",
    pic: "phuc",
    size: 8,
    label: "8 đòn",
    tip: "Gõ đúng từ để ra đòn. Sai hoặc chậm ba lần là thua.",
    Game: Boss,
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
    id: "collocate",
    group: "speed",
    name: "Kết hợp từ",
    pic: "giap",
    size: 8,
    label: "8 cụm",
    tip: "Make, do hay take? Chọn động từ đi đúng cụm trước khi hết giờ.",
    Game: Collocate,
    pool: () => collocations,
  },
  {
    id: "family",
    group: "build",
    name: "Cây họ từ",
    pic: "hien",
    size: 4,
    label: "4 họ từ",
    tip: "Đặt các dạng từ vào ô danh từ, động từ, tính từ.",
    Game: Family,
    pool: () => families,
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
    id: "tense",
    group: "letters",
    name: "Cần gạt thời gian",
    pic: "giap",
    size: 6,
    label: "6 câu",
    tip: "Gạt về quá khứ, hiện tại hay tương lai cho câu khớp thời gian.",
    Game: Tense,
    draw: timeline,
  },
  {
    id: "maze",
    group: "explore",
    name: "Mê cung câu",
    pic: "pet",
    size: 4,
    label: "4 mê cung",
    tip: "Mỗi ngã rẽ chọn từ đúng ngữ pháp để đi tiếp.",
    Game: Maze,
    pool: () => walks,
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
    tip: "Mỗi câu có một từ dùng sai. Bấm đúng từ đó, sai 3 lần là thua.",
    Game: Slips,
    pool: () => slips,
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
    id: "shift",
    group: "explore",
    name: "Vũ trụ lệch",
    pic: "giap",
    size: 3,
    label: "3 chỗ lệch",
    tip: "Đoạn thoại cũ bị đổi 3 từ. Nhớ lại tập và tìm ra chúng.",
    Game: Shift,
    pool: ({ e }) =>
      strange.filter((s) => s.episode === e.id).flatMap((s) => s.cards),
    draw: strangeScene,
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

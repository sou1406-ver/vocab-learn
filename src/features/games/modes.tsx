import type { ComponentType } from "react";
import type { Row } from "../../data/load";
import { words as pictured } from "../../data/pictures";
import type { Episode } from "../../data/episode";
import { size } from "./hunt/deal";
import { dialogue } from "./sentence/deal";
import { roomCards } from "./room/objects";
import { groupCards, mixedWords, topicWords } from "./bank/groups";
import { couples } from "./bank/opposites";
import { scenes, scriptCards } from "./match/deal";
import { dialogueCards, type Card, type RoundProps } from "./game";
import Hunt from "./hunt/Hunt";
import Verdict from "./verdict/Verdict";
import Sentence from "./sentence/Sentence";
import Cloze from "./cloze/Cloze";
import Catch from "./catch/Catch";
import Memory from "./memory/Memory";
import Listen from "./listen/Listen";
import Spell from "./spell/Spell";
import Fly from "./fly/Fly";
import Rain from "./rain/Rain";
import Room from "./room/Room";
import Balloon from "./arcade/Balloon";
import Mole from "./arcade/Mole";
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
/** What a game can draw its cards from. */
type Source = { e: Episode; words: Card[]; rows: Row[] };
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
  draw?: () => Card[];
  /** Fewest moves win, so there is no score to reach. */
  moves?: boolean;
};
export const groupNames = {
  reflex: "Phản xạ",
  speed: "Tốc độ",
  letters: "Giải đố chữ",
  build: "Ghép và xếp",
  explore: "Khám phá",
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
    id: "fly",
    group: "reflex",
    pool: lines,
    name: "Nghe bắt từ",
    pic: "hien",
    size: 5,
    label: "5 lượt",
    tip: "Nghe câu thoại, bắt đúng từ trước khi thẻ bay mất.",
    Game: Fly,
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
    size: 6,
    label: "6 lượt",
    tip: "Chọn từ đúng trước khi rơi xuống vạch vàng.",
    Game: Catch,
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
    id: "listen",
    group: "infer",
    name: "Bắt sóng",
    pic: "hien",
    size: 6,
    label: "6 lượt",
    tip: "Nghe từ tiếng Anh rồi chọn nghĩa. Có thể nghe chậm.",
    Game: Listen,
  },
  {
    id: "verdict",
    group: "speed",
    name: "Đúng hay sai",
    pic: "phuc",
    size: 8,
    label: "8 lượt",
    tip: "Kiểm tra xem từ và nghĩa có khớp nhau không.",
    Game: Verdict,
  },
  {
    id: "hunt",
    group: "letters",
    pool: ({ words }) =>
      words.filter((c) => c.text.length >= 3 && c.text.length <= size),
    name: "Săn chữ",
    pic: "hien",
    size: 5,
    label: "5 từ",
    tip: "Tìm từ ẩn trong bảng chữ cái qua nghĩa tiếng Việt.",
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
    label: "8 bóng",
    tip: "Đọc nghĩa, bắn đúng quả bóng trước khi nó bay mất.",
    Game: Balloon,
  },
  {
    id: "mole",
    group: "reflex",
    name: "Đập chuột",
    pic: "phuc",
    size: 6,
    label: "6 lượt",
    tip: "Chuột cầm từ thò lên. Chỉ đập từ thuộc nhóm đề yêu cầu.",
    Game: Mole,
    pool: () => groupCards,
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
    label: "4 câu",
    tip: "Từ rơi xuống. Xếp đúng chỗ thành câu thì hàng hoàn thành.",
    Game: Tetris,
    pool: ({ e }) => scriptCards(e, 3, 5),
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
];

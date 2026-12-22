import { shuffle, type Card } from "../game";
// Everyday word groups. No word may fit two groups: games ask for the odd one.
const raw = {
  "food|đồ ăn":
    "bread bánh mì, rice cơm, egg trứng, cheese phô mai, meat thịt, soup súp, cake bánh ngọt, salad rau trộn, sandwich bánh mì kẹp, noodle mì",
  "drinks|đồ uống":
    "water nước, milk sữa, coffee cà phê, tea trà, juice nước ép, beer bia, wine rượu vang, soda nước ngọt",
  "animals|động vật":
    "dog chó, cat mèo, bird chim, horse ngựa, cow bò, pig lợn, sheep cừu, rabbit thỏ, elephant voi, monkey khỉ",
  "family|gia đình":
    "mother mẹ, father bố, brother anh em trai, sister chị em gái, uncle chú bác, aunt cô dì, cousin anh em họ, grandmother bà",
  "body|cơ thể":
    "head đầu, hand bàn tay, foot bàn chân, eye mắt, ear tai, nose mũi, mouth miệng, leg chân, arm cánh tay, knee đầu gối",
  "clothes|quần áo":
    "shirt áo sơ mi, dress váy liền, hat mũ, coat áo khoác dài, shoe giày, sock tất, jacket áo khoác, skirt chân váy",
  "transport|phương tiện đi lại":
    "car ô tô, bus xe buýt, train tàu hỏa, plane máy bay, bicycle xe đạp, truck xe tải, ship tàu thủy, taxi xe taxi",
  "jobs|nghề nghiệp":
    "doctor bác sĩ, teacher giáo viên, farmer nông dân, driver tài xế, nurse y tá, lawyer luật sư, singer ca sĩ, engineer kỹ sư",
  "office things|đồ văn phòng":
    "printer máy in, folder bìa hồ sơ, stapler cái dập ghim, envelope phong bì, keyboard bàn phím, calendar lịch, marker bút dạ, scanner máy quét",
  "furniture|đồ nội thất":
    "chair ghế, bed giường, sofa ghế sô pha, shelf kệ, wardrobe tủ quần áo, table bàn, drawer ngăn kéo, armchair ghế bành",
  "weather|thời tiết":
    "rain mưa, snow tuyết, wind gió, storm bão, fog sương mù, sunshine nắng, thunder sấm, cloud mây",
  "colors|màu sắc":
    "red đỏ, blue xanh dương, green xanh lá, yellow vàng, black đen, white trắng, brown nâu, purple tím",
  "feelings|cảm xúc":
    "happy vui, sad buồn, angry giận, afraid sợ, tired mệt, bored chán, excited hào hứng, worried lo lắng",
  "places|nơi chốn":
    "school trường học, hospital bệnh viện, bank ngân hàng, library thư viện, airport sân bay, hotel khách sạn, museum bảo tàng, church nhà thờ",
  "sports|thể thao":
    "football bóng đá, tennis quần vợt, swimming bơi, running chạy bộ, basketball bóng rổ, golf gôn, boxing đấm bốc, volleyball bóng chuyền",
  "time|thời gian":
    "day ngày, week tuần, month tháng, year năm, hour giờ, minute phút, morning buổi sáng, evening buổi tối",
};
export type Group = {
  id: string;
  text: string;
  meaning: string;
  words: { text: string; meaning: string }[];
};
export const groups: Group[] = Object.entries(raw).map(([name, list]) => {
  const [text, meaning] = name.split("|");
  return {
    id: "group:" + text,
    text,
    meaning,
    words: list.split(", ").map((item) => {
      const at = item.indexOf(" ");
      return { text: item.slice(0, at), meaning: item.slice(at + 1) };
    }),
  };
});
export const group = (id: string) => groups.find((g) => g.id === id)!;
export const groupCards = groups.map(({ id, text, meaning }) => ({
  id,
  text,
  meaning,
}));
export const groupOf = (word: string) =>
  groups.find((g) => g.words.some((w) => w.text === word))!;
/** Three groups with three words each, for sorting games. */
export const mixedWords = (): Card[] =>
  shuffle(
    shuffle(groups)
      .slice(0, 3)
      .flatMap((g) => shuffle(g.words).slice(0, 3)),
  ).map(wordCard);
export const topicWords = (): Card[] =>
  shuffle(shuffle(groups)[0].words).slice(0, 8).map(wordCard);
const wordCard = (w: Group["words"][number]) => ({
  id: "word:" + w.text,
  ...w,
});
// Also right when typing any word of a topic, but never shown by a game.
const more: Record<string, string> = {
  food: "fish chicken beef pork fruit apple banana orange tomato potato onion carrot vegetable pizza pasta sugar salt butter chocolate cookie hamburger sausage corn pepper beans nuts honey jam steak ham lemon grape snack",
  drinks:
    "lemonade cocktail smoothie cola champagne whiskey vodka cocoa espresso latte",
  animals:
    "fish chicken mouse tiger lion bear snake frog duck goat wolf fox deer zebra giraffe whale shark dolphin turtle bee ant spider butterfly rat kitten puppy turkey goose camel panda kangaroo eagle owl penguin",
  family:
    "parent parents dad mom mum son daughter baby child children husband wife grandfather grandma grandpa nephew niece twin grandson granddaughter grandparents",
  body: "finger thumb toe neck shoulder back stomach chest heart face hair tooth teeth lip tongue skin bone brain elbow ankle wrist cheek chin forehead blood",
  clothes:
    "trousers pants jeans shorts sweater scarf glove gloves tie belt suit boot boots cap uniform blouse sandals hoodie vest pajamas underwear",
  transport:
    "bike motorcycle motorbike boat subway metro van helicopter airplane tram ferry scooter ambulance lorry rocket submarine",
  jobs: "cook chef waiter police policeman soldier actor artist writer pilot scientist manager secretary dentist baker accountant builder mechanic cleaner journalist photographer lawyer painter plumber firefighter vet architect musician dancer programmer",
  "office things":
    "pen pencil paper notebook desk computer phone stapler file ruler eraser glue scissors clip tape stamp copier laptop monitor mouse whiteboard projector notepad telephone",
  furniture:
    "desk cupboard cabinet bookcase stool couch bench mirror lamp dresser closet mattress nightstand",
  weather:
    "sun rainy sunny cloudy windy hot cold warm cool snowy foggy ice lightning rainbow hurricane tornado hail temperature dry wet",
  colors: "pink orange gray grey gold silver navy violet beige turquoise",
  feelings:
    "scared nervous proud surprised lonely calm upset glad jealous shy confused disappointed love hungry relaxed embarrassed stressed annoyed hopeful",
  places:
    "park restaurant cafe market supermarket shop store office station cinema theater zoo beach city village town stadium gym factory farm bakery pharmacy university house home post office temple pool bookstore",
  sports:
    "soccer baseball badminton skiing cycling hockey rugby surfing yoga skating wrestling karate judo climbing cricket gymnastics fishing sailing diving",
  time: "second night afternoon noon midnight today tomorrow yesterday century decade weekend monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december",
};
export const extras = (g: Group) => more[g.text].split(" ");

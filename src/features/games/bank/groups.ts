// Everyday word groups. No word may fit two groups: games ask for the odd one.
const raw = {
  "food|đồ ăn":
    "bread bánh mì, rice cơm, egg trứng, cheese phô mai, meat thịt, soup súp, cake bánh ngọt, salad rau trộn, sandwich bánh mì kẹp, noodle mì",
  "drinks|đồ uống":
    "water nước, milk sữa, coffee cà phê, tea trà, juice nước ép, beer bia, wine rượu vang, soda nước ngọt",
  "animals|động vật":
    "dog chó, cat mèo, bird chim, horse ngựa, cow bò, pig lợn, sheep cừu, chicken gà, elephant voi, mouse chuột",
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

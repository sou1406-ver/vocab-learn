const pos: Record<string, string> = {
  n: "danh từ",
  v: "động từ",
  adj: "tính từ",
  adv: "trạng từ",
  prep: "giới từ",
  num: "số từ",
  pron: "đại từ",
  det: "từ hạn định",
  conj: "liên từ",
  int: "thán từ",
};
const topics: Record<string, string> = {
  describing: "Miêu tả",
  "actions-general": "Hành động",
  "work-business": "Công việc",
  communication: "Giao tiếp",
  people: "Con người",
  time: "Thời gian",
  "shopping-money": "Mua sắm, tiền bạc",
  "science-tech": "Khoa học, công nghệ",
  "society-law": "Xã hội, luật pháp",
  "arts-media": "Nghệ thuật, truyền thông",
  "body-health": "Cơ thể, sức khỏe",
  "travel-transport": "Đi lại",
  "numbers-measure": "Số và đo lường",
  mind: "Suy nghĩ",
  education: "Học tập",
  home: "Nhà cửa",
  feelings: "Cảm xúc",
  "nature-animals": "Thiên nhiên, động vật",
  food: "Ăn uống",
  "places-direction": "Địa điểm, phương hướng",
  "entertainment-sports": "Giải trí, thể thao",
  "objects-materials": "Đồ vật, chất liệu",
  "clothes-looks": "Trang phục, vẻ ngoài",
};
const usage: Record<string, string> = {
  spoken: "văn nói",
  informal: "thân mật",
  formal: "trang trọng",
  us: "Anh Mỹ",
  uk: "Anh Anh",
};
export const posLabel = (key: string) => pos[key] ?? key;
export const topicLabel = (key: string) => topics[key] ?? key;
export const usageLabel = (key: string) => usage[key] ?? key;

import { shuffle, type Card } from "../game";
/** A thing to read or hear, and a question; the first option is right. */
export type Ask = Card & {
  title?: string;
  body: string;
  question?: string;
  options: string[];
  /** What happens when the answer is wrong. */
  oops?: string;
};
type Raw = Omit<Ask, "id" | "text" | "meaning"> & { vi: string };
const build = (kind: string, list: Raw[], text: (r: Raw) => string): Ask[] =>
  list.map(({ vi, ...raw }, i) => ({
    ...raw,
    id: kind + ":" + i,
    text: text({ vi, ...raw }),
    meaning: vi,
  }));
export const notices = build(
  "notice",
  [
    {
      title: "Office closed",
      body: "The office is closed on Friday for cleaning. Please take your bag and laptop home on Thursday.",
      question: "What should people do on Thursday?",
      options: ["Take their things home", "Clean the office", "Come at night"],
      vi: "Thứ sáu văn phòng đóng cửa để dọn, nên thứ năm mang đồ về.",
    },
    {
      title: "Meeting moved",
      body: "The team meeting is not at 9:00 today. It starts at 2:00 in Room 5. Please bring your report.",
      question: "When is the meeting?",
      options: ["At 2:00", "At 9:00", "At 5:00"],
      vi: "Cuộc họp dời sang 2 giờ, ở phòng 5.",
    },
    {
      title: "New printer",
      body: "We have a new printer on the second floor. The old one does not work. Ask Hiền if you need help.",
      question: "Where can you print?",
      options: ["On the second floor", "On the first floor", "In Hiền's room"],
      vi: "Máy in mới ở tầng hai. Máy cũ hỏng rồi.",
    },
    {
      title: "Lunch order",
      body: "Do you want lunch from the café? Write your name on the list before 10:30. Lunch comes at 12:00.",
      question: "What must you do before 10:30?",
      options: ["Write your name", "Eat lunch", "Call the café"],
      vi: "Muốn đặt bữa trưa thì ghi tên trước 10 giờ 30.",
    },
    {
      title: "Lost wallet",
      body: "I lost a small brown wallet near the lift this morning. If you find it, please call Phúc at desk 12.",
      question: "Why did Phúc write this?",
      options: ["He lost something", "He found a wallet", "He sells wallets"],
      vi: "Phúc làm mất một cái ví nâu nhỏ gần thang máy.",
    },
    {
      title: "Parking",
      body: "Please do not park in front of the main door this week. Trucks need the space. Use the car park behind the building.",
      question: "Where can you park this week?",
      options: [
        "Behind the building",
        "At the main door",
        "Next to the trucks",
      ],
      vi: "Tuần này đỗ xe ở phía sau tòa nhà.",
    },
    {
      title: "From: Linh",
      body: "Hi Giáp, I am sick today and cannot come to work. Can you send the pictures to the customer before 4:00? Thank you!",
      question: "What does Linh ask Giáp to do?",
      options: ["Send the pictures", "Visit the customer", "Buy medicine"],
      vi: "Linh ốm nên nhờ Giáp gửi ảnh cho khách trước 4 giờ.",
    },
    {
      title: "English class",
      body: "Free English class for all workers! Every Tuesday and Thursday, 5:30 to 6:30. The first class is next week.",
      question: "How often is the class?",
      options: ["Twice a week", "Every day", "Once a month"],
      vi: "Lớp học thứ ba và thứ năm, tức là hai buổi một tuần.",
    },
    {
      title: "Water problem",
      body: "There is no water on floors 3 and 4 until noon. You can use the rooms on floor 2.",
      question: "Which floor has water this morning?",
      options: ["Floor 2", "Floor 3", "Floor 4"],
      vi: "Tầng 3 và 4 mất nước tới trưa, dùng tầng 2.",
    },
  ],
  (r) => r.question + " " + r.options[0] + ".",
);
export const interviews = build(
  "interview",
  [
    {
      body: "Tell me about yourself.",
      options: [
        "I'm a student and I love drawing.",
        "Yourself is over there.",
        "It is ten dollars.",
      ],
      oops: "Người phỏng vấn nhìn quanh tìm “yourself” rồi gãi đầu.",
      vi: "Giới thiệu về bản thân bạn đi.",
    },
    {
      body: "Why do you want this job?",
      options: [
        "Because I like helping people.",
        "Because it is Monday.",
        "Yes, I am a job.",
      ],
      oops: "Người phỏng vấn lật tờ lịch ra xem hôm nay thứ mấy.",
      vi: "Vì sao bạn muốn công việc này?",
    },
    {
      body: "Can you work on weekends?",
      options: [
        "Yes, I can work on Saturdays.",
        "The weekend is blue.",
        "I went there last year.",
      ],
      oops: "Người phỏng vấn viết “cuối tuần màu xanh” vào sổ.",
      vi: "Bạn làm được cuối tuần không?",
    },
    {
      body: "What are you good at?",
      options: [
        "I'm good at using computers.",
        "I'm good, thank you.",
        "At the bus stop.",
      ],
      oops: "Người phỏng vấn gật đầu: “Tôi cũng khỏe, nhưng…”",
      vi: "Bạn giỏi việc gì?",
    },
    {
      body: "When can you start?",
      options: [
        "I can start next week.",
        "In the kitchen.",
        "It started raining.",
      ],
      oops: "Người phỏng vấn đi vào bếp chờ bạn.",
      vi: "Khi nào bạn bắt đầu được?",
    },
    {
      body: "Do you have any questions?",
      options: [
        "Yes. What time does work begin?",
        "No questions live here.",
        "I have two cats.",
      ],
      oops: "Người phỏng vấn hỏi tên hai con mèo. Buổi phỏng vấn lạc đề.",
      vi: "Bạn có câu hỏi nào không?",
    },
    {
      body: "How do you come to work?",
      options: [
        "I come by bus.",
        "I come from my mother.",
        "Very well, thanks.",
      ],
      oops: "Người phỏng vấn im lặng ba giây rồi uống nước.",
      vi: "Bạn đi làm bằng gì?",
    },
    {
      body: "What did you do in your last job?",
      options: [
        "I answered phone calls.",
        "I will do it tomorrow.",
        "My last job is a table.",
      ],
      oops: "Người phỏng vấn gõ thử lên bàn: “Cái bàn này à?”",
      vi: "Ở công việc trước bạn làm gì?",
    },
    {
      body: "Can you speak English?",
      options: [
        "Yes, a little.",
        "Yes, I am a spoon.",
        "English is on the left.",
      ],
      oops: "Người phỏng vấn nhìn sang bên trái. Không có ai cả.",
      vi: "Bạn nói được tiếng Anh không?",
    },
  ],
  (r) => r.body + " " + r.options[0],
);
export const messages = build(
  "message",
  [
    {
      body: "Excuse me. I can't find my hotel. It is near a big church. Can you help me?",
      options: [
        "Bạn ấy bị lạc, cần tìm khách sạn.",
        "Bạn ấy muốn đi nhà thờ.",
        "Bạn ấy muốn đặt phòng.",
      ],
      vi: "Bạn ấy không tìm thấy khách sạn, nó ở gần một nhà thờ lớn.",
    },
    {
      body: "My train leaves in ten minutes and I don't have a ticket yet!",
      options: [
        "Bạn ấy vội, cần mua vé ngay.",
        "Bạn ấy vừa xuống tàu.",
        "Bạn ấy muốn trả vé.",
      ],
      vi: "Tàu chạy sau mười phút mà bạn ấy chưa có vé.",
    },
    {
      body: "This soup is very good, but it is too hot for my little son.",
      options: [
        "Súp ngon nhưng quá nóng với con trai.",
        "Súp dở nên con không ăn.",
        "Con trai muốn thêm súp.",
      ],
      vi: "Súp ngon nhưng quá nóng với cậu con trai nhỏ.",
    },
    {
      body: "I like this shirt, but do you have a bigger one? This is too small.",
      options: [
        "Bạn ấy cần áo cỡ lớn hơn.",
        "Bạn ấy muốn áo rẻ hơn.",
        "Bạn ấy muốn áo màu khác.",
      ],
      vi: "Áo này nhỏ quá, bạn ấy cần cái to hơn.",
    },
    {
      body: "I feel sick. My head hurts and I am very cold.",
      options: [
        "Bạn ấy ốm, đau đầu và lạnh.",
        "Bạn ấy đói và buồn ngủ.",
        "Bạn ấy bị đau tay.",
      ],
      vi: "Bạn ấy thấy mệt, đau đầu và rất lạnh.",
    },
    {
      body: "We want to take a photo here. Could you hold my camera, please?",
      options: [
        "Họ nhờ chụp ảnh giúp.",
        "Họ muốn mua máy ảnh.",
        "Họ bị mất máy ảnh.",
      ],
      vi: "Họ muốn chụp ảnh và nhờ cầm máy ảnh giúp.",
    },
    {
      body: "Is this seat free? My friend and I want to sit together.",
      options: [
        "Hỏi ghế này có ai ngồi chưa.",
        "Hỏi giá của cái ghế.",
        "Hỏi bạn của mình ở đâu.",
      ],
      vi: "Bạn ấy hỏi ghế còn trống không để ngồi cùng bạn.",
    },
    {
      body: "I left my bag on the bus. It is black and my phone is inside.",
      options: [
        "Bỏ quên túi có điện thoại trên xe buýt.",
        "Bị mất điện thoại màu đen ở nhà.",
        "Muốn mua túi màu đen.",
      ],
      vi: "Bạn ấy để quên cái túi đen trên xe buýt, trong túi có điện thoại.",
    },
    {
      body: "The museum is closed today, so we are going to the park.",
      options: [
        "Bảo tàng đóng cửa nên họ đi công viên.",
        "Công viên đóng cửa nên họ đi bảo tàng.",
        "Hôm nay họ ở nhà.",
      ],
      vi: "Hôm nay bảo tàng đóng cửa nên họ đi công viên.",
    },
  ],
  (r) => r.body,
);
export const adverts = build(
  "ad",
  [
    {
      title: "Hot coffee",
      body: "Buy one cup, get one ___!",
      options: ["free", "tired", "early", "under"],
      vi: "Mua một cốc, tặng một cốc.",
    },
    {
      title: "Big sale",
      body: "All shoes are half ___ this weekend.",
      options: ["price", "water", "door", "weather"],
      vi: "Cuối tuần này mọi đôi giày giảm nửa giá.",
    },
    {
      title: "Quiet please",
      body: "The baby animals are ___. Do not touch the glass.",
      options: ["sleeping", "raining", "selling", "closing"],
      vi: "Thú con đang ngủ, đừng chạm vào kính.",
    },
    {
      title: "Sky Airlines",
      body: "Fly to a new ___ every day!",
      options: ["world", "spoon", "homework", "sock"],
      vi: "Mỗi ngày bay tới một thế giới mới!",
    },
    {
      title: "Wet floor",
      body: "Be ___! Walk slowly here.",
      options: ["careful", "hungry", "late", "expensive"],
      vi: "Cẩn thận sàn ướt, đi chậm thôi.",
    },
    {
      title: "Star Gym",
      body: "Get strong with us. Your first ___ is free.",
      options: ["class", "rain", "egg", "island"],
      vi: "Buổi tập đầu tiên miễn phí.",
    },
    {
      title: "Moon Hotel",
      body: "Clean rooms and a warm ___ for a good night.",
      options: ["bed", "bus", "pencil", "road"],
      vi: "Phòng sạch, giường ấm cho giấc ngủ ngon.",
    },
    {
      title: "Lost pet",
      body: "Small green cat. If you ___ it, please call Linh.",
      options: ["see", "cook", "wear", "drive"],
      vi: "Mèo nhỏ màu xanh lá. Ai thấy thì gọi cho Linh.",
    },
    {
      title: "Green Bookshop",
      body: "Bring an old book and ___ a new one home.",
      options: ["take", "drink", "sleep", "rain"],
      vi: "Mang sách cũ tới, đem một quyển mới về.",
    },
    {
      title: "Bridge closed",
      body: "Please use the other ___ until Monday.",
      options: ["road", "soup", "teacher", "color"],
      vi: "Cầu đóng, đi đường khác tới thứ hai.",
    },
  ],
  (r) => r.body.replace("___", r.options[0]),
);
const shows: { title: string; body: string; asks: Omit<Raw, "body">[] }[] = [
  {
    title: "Weather",
    body: "Good morning! Here is the weather. It is sunny now, but it will rain this afternoon. Please take an umbrella. Tonight will be cold, about ten degrees.",
    asks: [
      {
        question: "What is the weather like now?",
        options: ["Sunny", "Rainy", "Snowy"],
        vi: "Bây giờ trời nắng.",
      },
      {
        question: "What should you take?",
        options: ["An umbrella", "A hat", "A camera"],
        vi: "Nên mang ô vì chiều có mưa.",
      },
      {
        question: "How will it be tonight?",
        options: ["Cold", "Hot", "Windy"],
        vi: "Tối nay trời lạnh.",
      },
    ],
  },
  {
    title: "City Pizza",
    body: "Are you hungry? Come to City Pizza! Every large pizza is only eight dollars this week. We are next to the train station. We open at eleven and close at ten.",
    asks: [
      {
        question: "How much is a large pizza?",
        options: ["Eight dollars", "Eleven dollars", "Ten dollars"],
        vi: "Pizza cỡ lớn giá tám đô.",
      },
      {
        question: "Where is City Pizza?",
        options: [
          "Next to the train station",
          "Behind the school",
          "Near the airport",
        ],
        vi: "Quán ở cạnh ga tàu.",
      },
      {
        question: "What time does it open?",
        options: ["At eleven", "At eight", "At ten"],
        vi: "Quán mở cửa lúc mười một giờ.",
      },
    ],
  },
  {
    title: "City news",
    body: "This is the city news. A new library opens on Saturday. It has five floors and a small café. Children can borrow books for free. The mayor will be there at nine.",
    asks: [
      {
        question: "What is new in the city?",
        options: ["A library", "A school", "A hospital"],
        vi: "Thành phố có thư viện mới.",
      },
      {
        question: "When does it open?",
        options: ["On Saturday", "On Sunday", "On Friday"],
        vi: "Thư viện mở cửa thứ bảy.",
      },
      {
        question: "Who can borrow books for free?",
        options: ["Children", "Teachers", "The mayor"],
        vi: "Trẻ em được mượn sách miễn phí.",
      },
    ],
  },
  {
    title: "Traffic",
    body: "Hello, drivers. There is a big truck on Green Bridge, and cars cannot move. Please use River Road. The police say the bridge will open again at six this evening.",
    asks: [
      {
        question: "What is on the bridge?",
        options: ["A big truck", "A bus", "A tree"],
        vi: "Có một xe tải lớn trên cầu.",
      },
      {
        question: "Which way should drivers go?",
        options: ["River Road", "Green Bridge", "Police Street"],
        vi: "Tài xế nên đi River Road.",
      },
      {
        question: "When will the bridge open?",
        options: ["At six", "At seven", "Tomorrow"],
        vi: "Cầu mở lại lúc sáu giờ tối.",
      },
    ],
  },
];
/** Three questions about one show. */
export const broadcasts: Ask[] = shows.flatMap(({ title, body, asks }) =>
  asks.map(({ vi, ...ask }, i) => ({
    ...ask,
    id: "show:" + title + i,
    text: ask.question + " " + ask.options[0] + ".",
    meaning: vi,
    title,
    body,
  })),
);
export const broadcast = () => {
  const [{ title }] = shuffle(shows);
  return broadcasts.filter((b) => b.title === title);
};

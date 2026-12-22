import type { Card } from "../game";
export type Frame = Card & { start: string; end: string; fits: string[] };
// Frame with ___ | nghĩa | words that fit, the first one shown as a sample
const raw = `This is a really big ___. | Đây là một … rất to. | house dog cat box city car tree school room book fish bag table bed door problem family ship cake country bird park bus shop store bear horse
I drink ___ every morning. | Sáng nào tôi cũng uống … | water coffee tea milk juice
She is very ___ today. | Hôm nay cô ấy rất … | happy sad tired angry busy hungry sick beautiful excited nervous quiet worried bored pretty kind funny late lazy lucky thirsty sleepy
I want to buy a new ___. | Tôi muốn mua một … mới. | phone car bag shirt hat book computer house bike dress watch table camera bed chair laptop coat bicycle guitar pen jacket lamp television tv
We go to ___ by bus. | Chúng tôi đi … bằng xe buýt. | school work hanoi town church london class
Can you open the ___? | Bạn mở giúp … được không? | door window box book bag bottle gift letter gate file shop store envelope drawer
My mother is a ___. | Mẹ tôi là … | teacher doctor nurse cook singer farmer lawyer driver writer waiter manager dentist scientist chef baker student artist dancer
It is ___ outside. | Ngoài trời … | cold hot raining sunny dark rainy warm windy snowing cool cloudy wet snowy noisy quiet beautiful dry
There is a cat under the ___. | Có một con mèo dưới … | table bed chair car tree desk sofa house bench box umbrella bridge blanket
I like to ___ on Sundays. | Chủ nhật tôi thích … | sleep read swim cook run play sing dance shop walk draw relax rest eat study travel paint fish write drive work
Please give me some ___. | Cho tôi xin một ít … | water money food time bread milk help rice paper tea coffee cake fruit sugar salt juice advice soup cheese meat information
Don't ___ in the library. | Đừng … trong thư viện. | talk eat run shout sleep sing drink dance smoke play cook speak call jump fight
He can ___ very fast. | Anh ấy … rất nhanh. | run swim read write drive type eat talk walk learn cook speak work move think draw drink
I left my ___ at home. | Tôi để quên … ở nhà. | phone wallet key keys bag book umbrella money homework hat laptop watch glasses card pen ticket jacket passport coat camera`;
export const frames: Frame[] = raw.split("\n").map((line) => {
  const [frame, meaning, list] = line.split(" | ");
  const [start, end] = frame.split("___");
  const fits = list.split(" ");
  return {
    id: "frame:" + frame,
    text: start + fits[0] + end,
    meaning,
    start,
    end,
    fits,
  };
});

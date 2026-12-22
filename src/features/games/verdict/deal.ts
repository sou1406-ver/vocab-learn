import { collocations, verbs as partners } from "../bank/collocations";
import { claims } from "../bank/claims";
import { slips } from "../bank/errors";
import { shuffle, type Card } from "../game";
import { decoys, type Stream } from "../words";
/** One card to swipe: is what it says true? */
export type Statement = {
  card: Card;
  truth: boolean;
  text: string;
  /** Vietnamese below the English line, when it belongs to the claim. */
  claim?: string;
  ask: string;
  /** Said when the answer was wrong. */
  fix: string;
};
const coin = () => Math.random() < 0.5;
/** Words, phrases, grammar and the story take turns at random. */
export function claimer(words: Stream, pool: Card[], episode: string) {
  const decks = {
    story: shuffle(claims[episode] ?? []),
    phrase: shuffle(collocations),
    grammar: shuffle(slips),
  };
  const turn = { story: 0, phrase: 0, grammar: 0 };
  const deal = <K extends keyof typeof decks>(k: K) =>
    decks[k][turn[k]++ % decks[k].length] as (typeof decks)[K][number];
  return (): Statement => {
    const roll = Math.random();
    const truth = coin();
    if (roll < 0.15 && decks.story.length) {
      const card = deal("story");
      return {
        card,
        truth: card.truth,
        text: card.text,
        ask: "Chuyện này có xảy ra trong tập không?",
        fix: card.meaning,
      };
    }
    if (roll < 0.35) {
      const card = deal("phrase");
      const verb = truth
        ? card.verb
        : shuffle(partners.filter((v) => v !== card.verb))[0];
      return {
        card,
        truth,
        text: verb + " " + card.rest,
        claim: card.meaning,
        ask: "Cụm này nói đúng chưa?",
        fix: "Đúng là “" + card.text + "”.",
      };
    }
    if (roll < 0.5) {
      const card = deal("grammar");
      return {
        card,
        truth,
        text: truth ? card.text : card.words.join(" "),
        ask: "Câu này đúng ngữ pháp không?",
        fix: truth ? "Câu này đúng." : card.meaning,
      };
    }
    const card = words.next();
    const [other] = decoys(card, pool, 1);
    return {
      card,
      truth,
      text: card.text,
      claim: truth ? card.meaning : other.meaning,
      ask: "Từ và nghĩa có khớp không?",
      fix: card.text + " · " + card.meaning,
    };
  };
}

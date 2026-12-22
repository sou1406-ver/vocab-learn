import type { Progress, Sense, Word } from "../data/types";
import { day } from "./date";
export const intervals = [1, 3, 7, 14, 30, 60];
export type History = Record<string, Progress | undefined>;
export function eligible(word: Word, sense: Sense, history: History) {
  const state = sense.unlockAfter && history[sense.unlockAfter]?.state;
  return (
    !word.isFunctionWord &&
    sense.learnable === true &&
    (!sense.unlockAfter || state === "learning" || state === "stable")
  );
}
export function due(history: History, today = day()) {
  return Object.values(history).filter(
    (p): p is Progress =>
      !!p && (p.state === "seen" || !p.recall || p.recall.due <= today),
  );
}
export function encounter(senseId: string, at = new Date()): Progress {
  return { senseId, state: "seen", firstSeen: { date: day(at) } };
}
export function grade(
  progress: Progress,
  key: "recognize" | "recall",
  correct: boolean,
  at = new Date(),
): Progress {
  const old = progress[key];
  const box = Math.max(1, Math.min(6, (old?.box ?? 0) + (correct ? 1 : -1)));
  const next = {
    ...progress,
    [key]: {
      box,
      due: day(at, intervals[box - 1]),
      lastReviewed: day(at),
      lapses: (old?.lapses ?? 0) + Number(!correct),
    },
  };
  next.state =
    (next.recognize?.box ?? 0) >= 5 && (next.recall?.box ?? 0) >= 5
      ? "stable"
      : "learning";
  return next;
}

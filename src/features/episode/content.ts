import { batch, type Entry, type Row } from "../../data/load";
import type { Episode, Line } from "../../data/episode";
export type Vocabulary = Record<
  string,
  { word: Entry["word"]; sense: Entry["senses"][number] }
>;
export async function json<T>(name: string): Promise<T> {
  const r = await fetch("/episodes/" + name + ".json");
  if (!r.ok) throw Error(name);
  return r.json();
}
export async function loadEpisode(id: string, rows: Row[]) {
  const [e, forms] = await Promise.all([
    json<Episode>(id),
    json<Record<string, string>>("forms"),
  ]);
  const dict: Vocabulary = {};
  const fetched = new Set<number>();
  async function load(ids: string[]) {
    const requested = new Set(ids.map((id) => id.split("#")[0]));
    const numbers = new Set(
      rows
        .filter((x) => requested.has(x.id) && !fetched.has(x.batch))
        .map((x) => x.batch),
    );
    await Promise.all(
      [...numbers].map(async (n) => {
        for (const { word, senses } of await batch(n))
          for (const sense of senses) dict[sense.id] = { word, sense };
        fetched.add(n);
      }),
    );
  }
  const ids = [
    ...e.newWords,
    ...e.reviewWords,
    ...e.part3.writing.useWords,
    ...e.script.flatMap((n) =>
      "words" in n ? n.words.map((x) => x.senseId) : [],
    ),
  ];
  await load(ids);
  await load(ids.flatMap((id) => dict[id].sense.unlockAfter ?? []));
  function lookup(text: string, line: Line) {
    const lower = text.toLowerCase();
    const exact = line.words.find((w) => w.form.toLowerCase() === lower);
    if (exact) return dict[exact.senseId].sense.meaningVi;
    const support = e.supportWords.find((w) => w.text.toLowerCase() === lower);
    return (
      support?.vi ??
      (
        rows.find((r) => r.text.toLowerCase() === lower) ??
        rows.find((r) => r.id === forms[lower])
      )?.meaning ??
      "Chưa có nghĩa trong từ điển."
    );
  }
  return { e, dict, lookup };
}
export type Content = Awaited<ReturnType<typeof loadEpisode>>;
let audio: HTMLAudioElement | undefined;
export function silence() {
  if (audio) {
    audio.onerror = null;
    audio.pause();
    audio = undefined;
  }
  window.speechSynthesis?.cancel();
}
export function play(e: Episode, line: Line, rate: number) {
  silence();
  audio = new Audio(line.audio || "/audio/" + e.id + "/" + line.id + ".mp3");
  audio.playbackRate = rate;
  const current = audio;
  current.play().catch(() => {
    if (current !== audio || !window.speechSynthesis) return;
    const speech = new SpeechSynthesisUtterance(line.en);
    speech.lang = "en-US";
    speech.rate = rate;
    speechSynthesis.speak(speech);
  });
}
export const names = {
  giap: "Giáp",
  phuc: "Phúc",
  linh: "Linh",
  hien: "Hiền",
  pet: "Mực",
  narrator: "Lời dẫn",
};

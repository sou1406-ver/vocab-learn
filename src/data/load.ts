import type { Sense, Word } from "./types";
export type Entry = { word: Word; senses: Sense[] };
export type Row = {
  id: string;
  text: string;
  us?: string;
  pos: string;
  meaning: string;
  batch: number;
  compact?: boolean;
  functionWord?: boolean;
};
async function load<T>(file: string): Promise<T> {
  const response = await fetch("/dictionary/" + file + ".json");
  if (!response.ok) throw Error("Không tải được từ điển");
  return response.json();
}
export const index = () => load<Row[]>("index");
export const batch = (id: number) => load<Entry[]>(String(id));

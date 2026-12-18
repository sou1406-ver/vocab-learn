import { useEffect, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  runTransaction,
} from "firebase/firestore";
import { db, save } from "../../lib/firebase";
import type { History } from "../../lib/srs";
import type { Run, Runs } from "./engine";
import type { Progress } from "../../data/types";
type Writing = { episodeId: string; text: string; updatedAt: number };
type Guest = {
  runs: Runs;
  progress: History;
  writings: Record<string, Writing>;
};
const key = "vocab.episodes.guest";
function guest(): Guest {
  return (
    JSON.parse(localStorage.getItem(key) ?? "null") ?? {
      runs: {},
      progress: {},
      writings: {},
    }
  );
}
export function useBook(uid: string, history: History) {
  const [local, setLocal] = useState(guest);
  const [cloud, setCloud] = useState<{ owner: string; runs: Runs }>();
  const [error, setError] = useState("");
  const fail = () =>
    setError("Không thể đồng bộ. Kiểm tra kết nối rồi tải lại trang.");
  useEffect(() => {
    setError("");
    if (!uid || !db) {
      setLocal(guest());
      setCloud(undefined);
      return;
    }
    const store = db;
    let stopped = false;
    let unsubscribe = () => {};
    async function sync() {
      const original = localStorage.getItem(key);
      if (original) {
        const pending = guest();
        await runTransaction(store, async (tx) => {
          const entries = Object.entries(pending.runs);
          const grades = Object.entries(pending.progress);
          const episodes = await Promise.all(
            entries.map(([id]) =>
              tx.get(doc(store, "users", uid, "episodes", id)),
            ),
          );
          const known = await Promise.all(
            grades.map(([id]) =>
              tx.get(doc(store, "users", uid, "progress", id)),
            ),
          );
          episodes.forEach((snapshot, i) => {
            const old = snapshot.data() as Run | undefined;
            const r = entries[i][1];
            if (
              r &&
              (!old ||
                (!old.done.required && r.done.required) ||
                (old.done.required === r.done.required &&
                  r.updatedAt > old.updatedAt))
            )
              tx.set(snapshot.ref, r);
          });
          known.forEach((snapshot, i) => {
            const old = snapshot.data() as Progress | undefined;
            const p = grades[i][1];
            if (p && (!old || (old.state === "seen" && p.recall)))
              tx.set(snapshot.ref, p, { merge: true });
          });
          for (const [id, w] of Object.entries(pending.writings))
            tx.set(doc(store, "users", uid, "writings", id), w);
        });
        if (localStorage.getItem(key) === original)
          localStorage.removeItem(key);
      }
    }
    sync()
      .catch(fail)
      .finally(() => {
        if (stopped) return;
        unsubscribe = onSnapshot(
          collection(store, "users", uid, "episodes"),
          (snap) => {
            setCloud({
              owner: uid,
              runs: Object.fromEntries(
                snap.docs.map((d) => [d.id, d.data() as Run]),
              ),
            });
          },
          fail,
        );
      });
    return () => {
      stopped = true;
      unsubscribe();
    };
  }, [uid]);
  function persist(change: (g: Guest) => void) {
    const next = guest();
    change(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setLocal(next);
    } catch {
      setError("Bộ nhớ thiết bị đầy. Chưa lưu được tiến độ.");
    }
  }
  function record(id: string, r: Run) {
    if (uid && db) {
      setCloud((prev) => ({ owner: uid, runs: { ...prev?.runs, [id]: r } }));
      void setDoc(doc(db, "users", uid, "episodes", id), r).catch(fail);
    } else persist((g) => (g.runs[id] = r));
  }
  function progress(p: Progress) {
    if (uid) void save(uid, p).catch(fail);
    else persist((g) => (g.progress[p.senseId] = p));
  }
  function writing(episodeId: string, text: string) {
    const id = crypto.randomUUID();
    const w = { episodeId, text, updatedAt: Date.now() };
    if (uid && db)
      void setDoc(doc(db, "users", uid, "writings", id), w).catch(fail);
    else persist((g) => (g.writings[id] = w));
  }
  return {
    runs: uid ? (cloud?.owner === uid ? cloud.runs : undefined) : local.runs,
    history: uid ? history : local.progress,
    record,
    progress,
    writing,
    error,
  };
}
export type Book = ReturnType<typeof useBook>;

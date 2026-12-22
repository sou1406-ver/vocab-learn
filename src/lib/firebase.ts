import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  onSnapshot,
  setDoc,
} from "firebase/firestore";
import type { Progress } from "../data/types";
import type { History } from "./srs";
const e = import.meta.env;
const config = {
  apiKey: e.VITE_FIREBASE_API_KEY,
  authDomain: e.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: e.VITE_FIREBASE_PROJECT_ID,
  appId: e.VITE_FIREBASE_APP_ID,
};
const app = Object.values(config).every(Boolean) ? initializeApp(config) : null;
const auth = app && getAuth(app);
export const db =
  app &&
  initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
export const configured = !!auth;
export function profile() {
  const user = auth?.currentUser;
  return (
    user && { name: user.displayName, email: user.email, photo: user.photoURL }
  );
}
export async function login() {
  if (auth) await signInWithPopup(auth, new GoogleAuthProvider());
}
export async function logout() {
  if (auth) await signOut(auth);
}
export function subscribe(
  update: (uid: string, history: History, pending: boolean) => void,
  error: () => void,
) {
  if (!auth || !db) return;
  const store = db;
  let stop = () => {};
  const unsubscribe = onAuthStateChanged(
    auth,
    (user) => {
      stop();
      update("", {}, false);
      if (user)
        stop = onSnapshot(
          collection(store, "users", user.uid, "progress"),
          { includeMetadataChanges: true },
          (snapshot) => {
            update(
              user.uid,
              Object.fromEntries(
                snapshot.docs.map((d) => [d.id, d.data() as Progress]),
              ),
              snapshot.metadata.hasPendingWrites,
            );
          },
          error,
        );
    },
    error,
  );
  return () => {
    stop();
    unsubscribe();
  };
}
export async function save(uid: string, p: Progress) {
  if (!db || !uid || auth?.currentUser?.uid !== uid)
    throw Error("Cần đăng nhập");
  await setDoc(doc(db, "users", uid, "progress", p.senseId), p, {
    merge: true,
  });
}

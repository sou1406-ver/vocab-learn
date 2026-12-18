import { readFileSync } from "node:fs";
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from "@firebase/rules-unit-testing";
import { doc, setDoc, getDoc, deleteDoc } from "firebase/firestore";
const env = await initializeTestEnvironment({
  projectId: "demo-vocab-learn",
  firestore: { rules: readFileSync("firestore.rules", "utf8") },
});
try {
  const owner = env.authenticatedContext("a").firestore();
  for (const path of [
    "users/a/progress/en:time#n1",
    "users/a/episodes/s0e01",
    "users/a/writings/sample",
  ]) {
    const progress = { senseId: "en:time#n1", state: "seen" };
    await assertSucceeds(setDoc(doc(owner, path), progress));
    await assertSucceeds(getDoc(doc(owner, path)));
    for (const db of [
      env.unauthenticatedContext().firestore(),
      env.authenticatedContext("b").firestore(),
    ]) {
      const ref = doc(db, path);
      await assertFails(getDoc(ref));
      await assertFails(setDoc(ref, progress));
      await assertFails(deleteDoc(ref));
    }

    await assertSucceeds(deleteDoc(doc(owner, path)));
  }
  await assertFails(setDoc(doc(owner, "dictionary/time"), { test: true }));
} finally {
  await env.cleanup();
}

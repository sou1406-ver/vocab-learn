import { createContext, useContext, useEffect } from "react";
export type Face = "neutral" | "happy" | "surprised" | "annoyed";
export const Reaction = createContext<(face: Face) => void>(() => {});
export function useReaction(face: Face) {
  const react = useContext(Reaction);
  useEffect(() => react(face), [face, react]);
}

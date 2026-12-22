import type { ReactNode } from "react";
/** A short message with a character, for waiting, errors and empty results. */
export function Notice({
  pose,
  error = false,
  children,
}: {
  pose: "pet-sleepy" | "hien-flustered" | "phuc-shocked";
  error?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="notice" role={error ? "alert" : "status"}>
      <img
        src={"/poses/" + pose + ".webp"}
        alt=""
        onError={(e) => {
          // The picture may be missing offline. The message stays.
          e.currentTarget.hidden = true;
        }}
      />
      <p>{children}</p>
    </div>
  );
}

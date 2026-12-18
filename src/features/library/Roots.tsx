import data from "./roots.json";
export default function Roots({ text }: { text?: string }) {
  const roots = data.roots.filter(
    (r) => !text || r.words.some((w) => w.text === text),
  );
  return (
    <section>
      <h2>Gốc từ</h2>
      {!roots.length && <p>Chưa có gốc từ trong thư viện.</p>}
      {roots.map((root) => (
        <details key={root.id}>
          <summary>
            {root.forms.join(" / ")} · {root.meaning}
          </summary>
          <p>{root.origin}</p>
          {root.words.map((w) => (
            <p key={w.text}>
              <b>{w.text}</b> ({w.parts.map((p) => p.text).join(" + ")}) —{" "}
              {w.meaning}
              <br />
              {w.logic}
            </p>
          ))}
        </details>
      ))}
    </section>
  );
}

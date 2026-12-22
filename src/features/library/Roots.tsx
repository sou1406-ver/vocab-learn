import data from "./roots.json";
import { posLabel } from "../../data/labels";
export default function Roots({ text }: { text?: string }) {
  const roots = data.roots.filter(
    (r) => !text || r.words.some((w) => w.text === text),
  );
  return (
    <section className="roots">
      {!roots.length && <p>Từ này chưa có gốc từ trong thư viện.</p>}
      {roots.map((root) => (
        <details key={root.id} open={!!text}>
          <summary>
            <small>{root.words.length} từ</small>{" "}
            <b>{root.forms.join(" / ")}</b> <span>{root.meaning}</span>
          </summary>
          <p className="rootOrigin">Nguồn gốc: {root.origin}</p>
          {root.words.map((w) => (
            <div className="rootWord" key={w.text}>
              <p>
                <b lang="en">{w.text}</b> {w.meaning}{" "}
                <small className="pos">{posLabel(w.pos)}</small>
              </p>
              <small>
                {w.parts.map((p) => p.text).join(" + ")}: {w.logic}
              </small>
            </div>
          ))}
        </details>
      ))}
    </section>
  );
}

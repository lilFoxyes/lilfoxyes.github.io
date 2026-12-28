import { useId, useState } from "react";
import type { Content } from "../content/types";
import { readHeader } from "../lib/firebird";

const isByte = (v: string) => /^[0-9a-f]{1,2}$/i.test(v);

/** Four editable bytes and what they say about the file. */
export function HeaderReader({ text, lang }: { text: Content["firebird"]; lang: string }) {
  const id = useId();
  const [bytes, setBytes] = useState(text.samples[0].bytes);
  const complete = bytes.every(isByte);
  const header = complete ? readHeader(bytes.map((b) => parseInt(b, 16))) : null;
  return (
    <section className="demo">
      <h2>{text.title}</h2>
      <p>{text.intro}</p>
      <div className="steps" role="group" aria-label={text.presets}>
        {text.samples.map((s) => (
          <button key={s.label} type="button" aria-pressed={s.bytes.join() === bytes.join().toUpperCase()} onClick={() => setBytes(s.bytes)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="bytes">
        {bytes.map((value, i) => (
          <label key={i} htmlFor={`${id}${i}`}>
            <span>{text.byte} {16 + i}</span>
            <input id={`${id}${i}`} value={value} maxLength={2} spellCheck={false} autoComplete="off" aria-invalid={!isByte(value)}
              onChange={(e) => setBytes(bytes.map((b, k) => (k === i ? e.target.value.toUpperCase() : b)))} />
          </label>
        ))}
      </div>
      <dl className="readout" aria-live="polite">
        <div>
          <dt>{text.pageSize}</dt>
          <dd>{header ? header.pageSize.toLocaleString(lang) : "–"}</dd>
          {header && !header.validPage && <small>{text.invalid}</small>}
        </div>
        <div><dt>{text.ods}</dt><dd>{header ? header.ods : "–"}</dd></div>
        <div><dt>{text.release}</dt><dd>{header ? (header.release ?? text.unknown) : "–"}</dd></div>
      </dl>
      <p className="note">{text.note}</p>
    </section>
  );
}

import { useId, useState } from "react";
import type { Content } from "../content/types";
import { schedule, waits } from "../lib/workers";

const WAITS = waits(60);
const ONE = schedule(WAITS, 1).total;

/** Requests spread over workers, drawn as one lane per worker. */
export function Workers({ text, lang }: { text: Content["workers"]; lang: string }) {
  const id = useId();
  const [workers, setWorkers] = useState(12);
  const { jobs, total } = schedule(WAITS, workers);
  const n = (v: number, digits = 0) => v.toLocaleString(lang, { maximumFractionDigits: digits, minimumFractionDigits: digits });
  return (
    <section className="demo">
      <h2>{text.title}</h2>
      <p>{text.intro}</p>
      <label htmlFor={id} className="range">
        <span>{text.slider}: <b>{workers}</b></span>
        <input id={id} type="range" min={1} max={20} value={workers} onChange={(e) => setWorkers(Number(e.target.value))} />
      </label>
      <div className="lanes" aria-hidden="true">
        {Array.from({ length: workers }, (_, lane) => (
          <div className="lane" key={lane}>
            {jobs.filter((j) => j.lane === lane).map((j) => (
              <i key={j.id} className={j.end - j.start > 2.5 ? "slow" : ""}
                style={{ left: `${(j.start / total) * 100}%`, width: `calc(${((j.end - j.start) / total) * 100}% - 2px)` }} />
            ))}
          </div>
        ))}
      </div>
      <dl className="readout" aria-live="polite">
        <div><dt>{text.one}</dt><dd>{n(ONE)} s</dd></div>
        <div><dt>{text.now}</dt><dd>{n(total, 1)} s</dd></div>
        <div><dt>{text.faster}</dt><dd>{n(ONE / total, 1)}×</dd></div>
      </dl>
      <p className="note">{text.note}</p>
    </section>
  );
}

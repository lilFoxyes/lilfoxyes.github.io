import { useId, useState } from "react";
import type { Content } from "../content/types";
import { actOf, recall, stem, stems, verdict, type Duty as Who } from "../lib/recall";

const BOTH: Who[] = ["main", "backup"];

/** Text with the words that made the note be found underlined. */
function Marked({ text, asked }: { text: string; asked: Set<string> }) {
  return text.split(/([\p{L}\p{N}]+)/u).map((part, i) => {
    const s = i % 2 ? stem(part) : null;
    return s && asked.has(s) ? <mark key={i}>{part}</mark> : part;
  });
}

/** A question, the invented notes it finds, and what whoever is on duty may do about it. */
export function Duty({ text }: { text: Content["duty"] }) {
  const id = useId();
  const [question, setQuestion] = useState(text.examples[0]);
  const [who, setWho] = useState<Who>("main");
  const asked = stems(question);
  const found = recall(question, text.notes);
  const act = actOf(question);
  const result = verdict(act, who);
  return (
    <section className="demo duty">
      <h2>{text.title}</h2>
      <p>{text.intro}</p>
      <div className="steps" role="group" aria-label={text.examplesLabel}>
        {text.examples.map((e) => (
          <button key={e} type="button" aria-pressed={e === question} onClick={() => setQuestion(e)}>{e}</button>
        ))}
      </div>
      <label className="ask" htmlFor={id}>
        <span>{text.input}</span>
        <input id={id} value={question} maxLength={120} autoComplete="off" onChange={(e) => setQuestion(e.target.value)} />
      </label>
      <div className="fit">
        <div aria-live="polite">
          <h3>{text.found}</h3>
          {found.length === 0 ? <p>{text.none}</p> : (
            <ol className="found">
              {found.map(({ note }) => (
                <li key={note.title}>
                  <b><Marked text={note.title} asked={asked} /></b>
                  <p><Marked text={note.body} asked={asked} /></p>
                </li>
              ))}
            </ol>
          )}
        </div>
        <div>
          <h3 id={`${id}who`}>{text.whoLabel}</h3>
          <div className="steps" role="group" aria-labelledby={`${id}who`}>
            {BOTH.map((w) => (
              <button key={w} type="button" aria-pressed={w === who} onClick={() => setWho(w)}>{text.who[w]}</button>
            ))}
          </div>
          <dl className="ruling" aria-live="polite">
            <div><dt>{text.wants}</dt><dd>{text.acts[act]}</dd></div>
            <div><dt>{text.may}</dt><dd><b className={result}>{text.verdicts[result]}</b> {text.reasons[act][who]}</dd></div>
            <div><dt>{text.learns}</dt><dd>{text.keeps[who]}</dd></div>
          </dl>
        </div>
      </div>
      <p className="note">{text.note}</p>
    </section>
  );
}

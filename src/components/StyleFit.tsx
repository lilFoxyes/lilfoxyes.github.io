import { useId, useState } from "react";
import type { Content } from "../content/types";
import { rank, SKILLS, STYLES, type Profile } from "../lib/fit";

const NAMES = ["possession", "press", "counter"] as const;

/** Weights for a style of play and the ranking they produce, over invented players. */
export function StyleFit({ text }: { text: Content["fit"] }) {
  const id = useId();
  const [weights, setWeights] = useState<Profile>(STYLES.possession);
  const empty = SKILLS.every((s) => weights[s] === 0);
  return (
    <section className="demo">
      <h2>{text.title}</h2>
      <p>{text.intro}</p>
      <div className="steps" role="group" aria-label={text.title}>
        {NAMES.map((name) => (
          <button key={name} type="button" aria-pressed={SKILLS.every((s) => STYLES[name][s] === weights[s])} onClick={() => setWeights(STYLES[name])}>
            {text.styles[name]}
          </button>
        ))}
      </div>
      <div className="fit">
        <div>
          {SKILLS.map((skill) => (
            <label key={skill} htmlFor={id + skill} className="range">
              <span>{text.skills[skill]}: <b>{weights[skill]}</b></span>
              <input id={id + skill} type="range" min={0} max={5} value={weights[skill]}
                onChange={(e) => setWeights({ ...weights, [skill]: Number(e.target.value) })} />
            </label>
          ))}
        </div>
        <div aria-live="polite">
          <h3>{text.ranking}</h3>
          {empty ? <p>{text.empty}</p> : (
            <ol className="bars">
              {rank(weights).map((p, i) => (
                <li key={p.name} className={i === 0 ? "first" : ""}>
                  <span>{text.player} {p.name}</span>
                  <i><b style={{ width: `${p.score}%` }} /></i>
                  <em>{Math.round(p.score)}</em>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
      <p className="note">{text.note}</p>
    </section>
  );
}

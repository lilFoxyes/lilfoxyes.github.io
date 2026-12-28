import { Link } from "react-router";
import { Duty } from "./components/Duty";
import { HeaderReader } from "./components/HeaderReader";
import { StyleFit } from "./components/StyleFit";
import { Wall } from "./components/Wall";
import { Workers } from "./components/Workers";
import type { Content, Project } from "./content/types";
import { homePath, LINKS, projectPath } from "./site";

export function Home({ t }: { t: Content }) {
  return (
    <main id="main">
      <section className="hero band">
        <div>
          <h1>{t.hero.name}</h1>
          <p className="role">{t.hero.role}</p>
          <p className="pitch">{t.hero.pitch}</p>
          <p className="actions">
            <a className="button" href={t.hero.resumeFile}>{t.hero.resume}</a>
            <a href={LINKS.linkedin}>LinkedIn</a>
            <a href={LINKS.github}>GitHub</a>
            <a href={LINKS.email}>{t.hero.email}</a>
          </p>
        </div>
        <Wall text={t.wall} />
      </section>

      <section className="band" id="work">
        <h2 className="big">{t.work.title}</h2>
        <ul className="works">
          {t.projects.map((p) => (
            <li key={p.slug}>
              <Link to={projectPath(t.lang, p.slug)}>
                <p className="figure"><b>{p.figure}</b> <span>{p.figureLabel}</span></p>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.summary}</p>
                  <p className="stack">{p.stack.join(", ")}</p>
                </div>
                <span className="go">{t.work.open}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="band" id="career">
        <h2 className="big">{t.career.title}</h2>
        <ol className="jobs">
          {t.career.jobs.map((j) => (
            <li key={j.when}>
              <p>{j.when}</p>
              <div>
                <h3>{j.what}</h3>
                <p className="where">{j.where}</p>
                <p>{j.note}</p>
              </div>
            </li>
          ))}
        </ol>
        <h2 className="big">{t.skills.title}</h2>
        <dl className="skills">
          {t.skills.groups.map((g) => <div key={g.name}><dt>{g.name}</dt><dd>{g.items}</dd></div>)}
        </dl>
      </section>
    </main>
  );
}

function Demo({ kind, t }: { kind: Project["demo"]; t: Content }) {
  if (kind === "workers") return <Workers text={t.workers} lang={t.lang} />;
  if (kind === "firebird") return <HeaderReader text={t.firebird} lang={t.lang} />;
  if (kind === "fit") return <StyleFit text={t.fit} />;
  if (kind === "duty") return <Duty text={t.duty} />;
  return null;
}

export function Case({ t, project: p }: { t: Content; project: Project }) {
  const next = t.projects[(t.projects.indexOf(p) + 1) % t.projects.length];
  return (
    <main id="main">
      <header className="band case-head">
        <div>
          <h1>{p.title}</h1>
          <p className="pitch">{p.summary}</p>
          <p>{p.context}</p>
          <p>{p.stack.join(", ")}</p>
        </div>
        <div>
          {p.mascot && <img className="mascot" src={p.mascot.src} alt={p.mascot.alt} width={192} height={174} />}
          <p className="figure"><b>{p.figure}</b> <span>{p.figureLabel}</span></p>
        </div>
      </header>

      <div className="band case">
        <section>
          <h2>{t.project.problem}</h2>
          {p.problem.map((x) => <p key={x}>{x}</p>)}
        </section>
        <section>
          <h2>{t.project.role}</h2>
          <p>{p.role}</p>
        </section>
        <section className="wide">
          <h2>{p.flowTitle ?? t.project.flow}</h2>
          <ol className="flow">
            {p.flow.map((s) => <li key={s.title}><b>{s.title}</b><span>{s.note}</span></li>)}
          </ol>
        </section>
        {p.can && (
          <section className="wide">
            <h2>{p.can.title}</h2>
            <dl className="skills">{p.can.items.map((c) => <div key={c.name}><dt>{c.name}</dt><dd>{c.note}</dd></div>)}</dl>
          </section>
        )}
        <section className={p.table ? "" : "wide text"}>
          <h2>{p.hard.title}</h2>
          {p.hard.body.map((x) => <p key={x}>{x}</p>)}
        </section>
        {p.table && (
          <dl className="table">
            {p.table.rows.map(([name, why]) => <div key={name}><dt>{name}</dt><dd>{why}</dd></div>)}
          </dl>
        )}
        {p.demo && <div className="wide"><Demo kind={p.demo} t={t} /></div>}
        {p.image && (
          <figure className="shot">
            <img src={p.image.src} alt={p.image.alt} width={480} height={236} />
            <figcaption>{p.image.caption}</figcaption>
          </figure>
        )}
        <section>
          <h2>{t.project.results}</h2>
          <ul className="facts">{p.results.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <section>
          <h2>{t.project.change}</h2>
          <p>{p.change}</p>
        </section>
        {p.extra && (
          <section className={p.extra.body.length > 1 ? "wide text" : ""}>
            <h2>{p.extra.title}</h2>
            {p.extra.body.map((x) => <p key={x}>{x}</p>)}
          </section>
        )}
      </div>

      <Link className="band next" to={projectPath(t.lang, next.slug)}>
        <span>{t.project.next}</span>
        <b>{next.title}</b>
      </Link>
    </main>
  );
}

export function Missing({ t }: { t: Content }) {
  return (
    <main id="main" className="band">
      <h1>{t.project.missing}</h1>
      <p><Link to={homePath(t.lang)}>{t.nav.home}</Link></p>
    </main>
  );
}

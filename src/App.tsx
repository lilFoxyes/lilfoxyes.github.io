import { useEffect } from "react";
import { Link, Route, Routes, useLocation, useNavigationType, useParams } from "react-router";
import { Case, Home, Missing } from "./pages";
import { CONTENT, homePath, langOf, LINKS, mirror, pageMeta } from "./site";
import type { Content, Lang } from "./content/types";

function CaseRoute({ t }: { t: Content }) {
  const { slug } = useParams();
  const project = t.projects.find((p) => p.slug === slug);
  return project ? <Case key={slug} t={t} project={project} /> : <Missing t={t} />;
}

/** Remembers the language the reader picked, so the next visit opens in it. */
function remember(lang: Lang) {
  try {
    localStorage.setItem("lang", lang);
  } catch {
    // Storage can be blocked; the button still works, it is just not remembered.
  }
}

/** Keeps title, language and scroll right when the page changes without a reload. */
function usePageChange(path: string, hash: string, lang: Lang) {
  const how = useNavigationType();
  useEffect(() => {
    document.title = pageMeta(path).title;
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [path, lang]);
  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    // Going back keeps the place the browser remembers; a new page starts at the top, without gliding there.
    else if (how !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [path, hash, how]);
}

export function App() {
  const { pathname, hash } = useLocation();
  const lang = langOf(pathname);
  const t = CONTENT[lang];
  usePageChange(pathname, hash, lang);
  return (
    <>
      <a className="skip" href="#main">{t.nav.skip}</a>
      <nav className="band top">
        <Link to={homePath(lang)}><b>{t.nav.home}</b></Link>
        <Link to={`${homePath(lang)}#work`}>{t.nav.work}</Link>
        <Link to={`${homePath(lang)}#career`}>{t.nav.career}</Link>
        <a href="#contact">{t.nav.contact}</a>
        <Link to={mirror(pathname)} onClick={() => remember(lang === "en" ? "pt" : "en")} hrefLang={lang === "en" ? "pt-BR" : "en"} lang={lang === "en" ? "pt-BR" : "en"}>{t.nav.other}</Link>
      </nav>
      <Routes>
        {(["en", "pt"] as const).map((l) => (
          <Route key={l} path={homePath(l)}>
            <Route index element={<Home t={CONTENT[l]} />} />
            <Route path="work/:slug" element={<CaseRoute t={CONTENT[l]} />} />
          </Route>
        ))}
        <Route path="*" element={<Missing t={t} />} />
      </Routes>
      <footer className="band" id="contact">
        <h2 className="big">{t.contact.title}</h2>
        <p>{t.contact.body}</p>
        <p className="actions">
          <a className="button" href={LINKS.email}>{t.hero.email}</a>
          <a href={LINKS.linkedin}>LinkedIn</a>
          <a href={LINKS.github}>GitHub</a>
        </p>
        <p className="built">{t.contact.built}</p>
      </footer>
    </>
  );
}

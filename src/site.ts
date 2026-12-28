import { en } from "./content/en";
import { pt } from "./content/pt";
import type { Content, Lang } from "./content/types";

export const CONTENT: Record<Lang, Content> = { en, pt };

export const LINKS = {
  linkedin: "https://www.linkedin.com/in/gustavo-coutinho8",
  github: "https://github.com/lilFoxyes",
  email: "mailto:gustavo.coutinho.eng@gmail.com",
};

export const homePath = (lang: Lang) => (lang === "en" ? "/" : "/pt/");
export const projectPath = (lang: Lang, slug: string) => `${homePath(lang)}work/${slug}/`;

/** The same page in the other language. */
export function mirror(path: string): string {
  return path.startsWith("/pt") ? path.replace(/^\/pt\/?/, "/") : `/pt${path}`;
}

export const langOf = (path: string): Lang => (/^\/pt(\/|$)/.test(path) ? "pt" : "en");

/** Title and description of a page, used both by the prerender and when moving between pages. */
export function pageMeta(path: string): { title: string; description: string } {
  const t = CONTENT[langOf(path)];
  const project = t.projects.find((p) => path.includes(`/work/${p.slug}`));
  return project ? { title: `${project.title} · ${t.hero.name}`, description: project.summary } : t.meta;
}

/** Every address of the site, so each one becomes a real HTML file. */
export const PATHS = (["en", "pt"] as const).flatMap((lang) => [
  homePath(lang),
  ...CONTENT[lang].projects.map((p) => projectPath(lang, p.slug)),
]);

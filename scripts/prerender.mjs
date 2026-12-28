// Writes one real HTML file per address, so search engines, link previews and slow phones get the text right away.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { CONTENT, langOf, LINKS, mirror, pageMeta, PATHS, render } from "../dist-ssr/entry-server.js";

const SITE = "https://lilfoxyes.github.io";
const template = readFileSync("dist/index.html", "utf8");
const escape = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const versions = (path) => (langOf(path) === "pt" ? { pt: path, en: mirror(path) } : { pt: mirror(path), en: path });

// Runs before anything is drawn, on the English pages only: a reader whose browser is in Portuguese, or who chose
// Portuguese before, goes to the same page in Portuguese. The /pt/ addresses never redirect, so a link sent in
// Portuguese stays that way and search engines can read both versions.
const FOLLOW_READER = `<script>(function(){var l;try{l=localStorage.getItem("lang")}catch(e){}` +
  `if(/^pt/i.test(l||navigator.language))location.replace("/pt"+location.pathname+location.search+location.hash)})()</script>`;

// The one font file every page needs, asked for before the style sheet gets to it.
const font = readdirSync("dist/assets").find((f) => /^archivo-latin-wdth-normal-.*\.woff2$/.test(f));
if (!font) throw new Error("main font not found in dist/assets");

/** Who the site is about, in the form search engines read. */
function person(lang) {
  const { hero, meta } = CONTENT[lang];
  const data = {
    "@context": "https://schema.org", "@type": "Person", name: hero.name, jobTitle: hero.role.split(/ (?:in|em) /)[0],
    description: meta.description, url: SITE, sameAs: [LINKS.linkedin, LINKS.github],
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

function page(path, { index = true } = {}) {
  const lang = langOf(path);
  const { title, description, preview } = pageMeta(path);
  const { pt, en } = versions(path);
  if (!existsSync(join("dist", preview))) {
    // The pictures are taken from a build, so the first build of a new page has none; the published one must have it.
    const message = `no preview picture for ${path}: run scripts/preview.py and build again`;
    if (process.env.CI) throw new Error(message);
    console.warn(message);
  }
  const head = [
    ...(index && lang === "en" ? [FOLLOW_READER] : []),
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />`,
    ...(index
      ? [
          `<meta property="og:title" content="${escape(title)}" />`,
          `<meta property="og:description" content="${escape(description)}" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:url" content="${SITE}${path}" />`,
          `<meta property="og:locale" content="${lang === "pt" ? "pt_BR" : "en_US"}" />`,
          `<meta property="og:image" content="${SITE}${preview}" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta property="og:image:alt" content="${escape(title)}" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
          `<link rel="canonical" href="${SITE}${path}" />`,
          `<link rel="alternate" hreflang="en" href="${SITE}${en}" />`,
          `<link rel="alternate" hreflang="pt-BR" href="${SITE}${pt}" />`,
          `<link rel="alternate" hreflang="x-default" href="${SITE}${en}" />`,
        ]
      : [`<meta name="robots" content="noindex" />`]),
    ...(path === "/" || path === "/pt/" ? [person(lang)] : []),
  ].join("\n    ");
  // Replacement functions, because "$&" and friends inside the text would be expanded otherwise.
  return template
    .replace('<html lang="en">', () => `<html lang="${lang === "pt" ? "pt-BR" : "en"}">`)
    .replace("<!--head-->", () => head)
    .replace("<!--app-->", () => render(path));
}

for (const path of PATHS) {
  const file = join("dist", path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(path));
}
writeFileSync("dist/404.html", page("/404", { index: false }));

const entries = PATHS.map((path) => {
  const { pt, en } = versions(path);
  const link = (lang, to) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${SITE}${to}"/>`;
  return `  <url><loc>${SITE}${path}</loc>${link("en", en)}${link("pt-BR", pt)}</url>`;
});
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`);
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

rmSync("dist-ssr", { recursive: true });
console.log(`${PATHS.length} pages + 404`);

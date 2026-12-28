// Writes one real HTML file per address, so search engines, link previews and slow phones get the text right away.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { langOf, mirror, pageMeta, PATHS, render } from "../dist-ssr/entry-server.js";

const SITE = "https://lilfoxyes.github.io";
const template = readFileSync("dist/index.html", "utf8");
const escape = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Runs before anything is drawn, on the English pages only: a reader whose browser is in Portuguese, or who chose
// Portuguese before, goes to the same page in Portuguese. The /pt/ addresses never redirect, so a link sent in
// Portuguese stays that way and search engines can read both versions.
const FOLLOW_READER = `<script>(function(){var l;try{l=localStorage.getItem("lang")}catch(e){}` +
  `if(/^pt/i.test(l||navigator.language))location.replace("/pt"+location.pathname+location.search+location.hash)})()</script>`;

function page(path, { index = true } = {}) {
  const lang = langOf(path);
  const { title, description } = pageMeta(path);
  const pt = lang === "pt" ? path : mirror(path);
  const en = lang === "en" ? path : mirror(path);
  const head = [
    ...(index && lang === "en" ? [FOLLOW_READER] : []),
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:type" content="website" />`,
    ...(index
      ? [
          `<link rel="canonical" href="${SITE}${path}" />`,
          `<link rel="alternate" hreflang="en" href="${SITE}${en}" />`,
          `<link rel="alternate" hreflang="pt-BR" href="${SITE}${pt}" />`,
          `<link rel="alternate" hreflang="x-default" href="${SITE}${en}" />`,
        ]
      : [`<meta name="robots" content="noindex" />`]),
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
rmSync("dist-ssr", { recursive: true });
console.log(`${PATHS.length} pages + 404`);

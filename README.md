# Portfolio

Personal site of Gustavo Coutinho, data engineer. React, TypeScript and Vite, built into static HTML.

    npm install
    npm run dev      # development
    npm test         # logic behind the interactive parts, and both languages in step
    npm run build    # type check, bundle and one HTML file per page, in dist/

Live at https://lilfoxyes.github.io. Every push to `main` runs the tests, builds and publishes.

- `src/content/en.ts` and `pt.ts` hold every text of the site. Edit there.
- `src/lib/` holds the logic (tile wall, worker schedule, file header, style fit, note search), with no React in it.
- `scripts/prerender.mjs` writes each page as real HTML, so it opens without waiting for JavaScript.
- `scripts/preview.py` draws the pictures shown when a link is shared. Run it when a title, a summary or a figure changes.
- `scripts/public_resume.py` makes the public copy of the resume, without the phone number.

The players in the scouting page and the requests in the collection page are invented, and the pages say so.

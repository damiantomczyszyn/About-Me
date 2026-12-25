# Damian Tomczyszyn, portfolio

Personal site: **https://damiantomczyszyn.github.io/About-Me/** (English: `?lang=en`).

Static HTML, CSS and a little vanilla JavaScript, served by GitHub Pages from `main`. No build step, no external CDNs, no cookies or analytics.

## Structure

| Path | What it is |
|---|---|
| `index.html` | The whole page, Polish and English side by side |
| `css/styles.css` | Colour tokens (dark by default, light opt-in), layout, print styles |
| `js/main.js` | Progressive enhancement: language, theme, current section, copy e-mail |
| `fonts/` | Self-hosted Red Hat Display, Text and Mono (variable, latin + latin-ext, SIL OFL) |
| `img/portrait-*` | Portrait cropped so the white studio background melts into the white badge |
| `img/ocr-line-*.png` | Three lines from the scan of a 1916 book, part of the BSc thesis test set (`-m`: the same line broken in two for phones) |
| `img/og-image.jpg` | Preview shown when the link is shared |
| `docs/CV_Dark_Uniwersalne.html` | Source of the CV |
| `docs/Damian_Tomczyszyn_CV_Uniwersalne.pdf` | The CV linked from the site (keep this file name stable) |

## Editing content

Every text exists twice, as a pair of elements with `lang="pl"` and `lang="en"`:

```html
<span lang="pl">Kontakt</span><span lang="en">Contact</span>
```

CSS shows the English half when `<html lang>` is `en` and the Polish half in every other case, so the page is Polish without JavaScript. Text that must stay visible in both versions (the English book quoted in the OCR project) carries `data-keep`. Attributes can't be paired, so `aria-label` and `alt` use `data-label-pl` / `data-label-en` and `data-alt-pl` / `data-alt-en`. The page title and description live in `data-title-*` / `data-description-*` on `<html>`. The Polish ones are repeated in `<title>`, `<meta name="description">`, `og:title` and `og:description`, because link previews don't run JavaScript, so change both places.

Rules the content follows:

- **Skills table:** the first column lists only what is used in the current job, per the CV (Bash and Git are not tied to the job there, but the owner confirmed them). Everything else goes in the second. On phones the column names become short labels, set in `css/styles.css` (`.skills td:nth-child(…)::before`).
- **Diagrams:** a solid line means built, a dashed line (`node--planned`) means planned.
- **OCR figure:** the text under each scanned line is the program's real output, i.e. the network's reading after its spell-checker, copied from `recognized_texts.txt` in the thesis repository. `<mark>` underlines the errors.
- **Repository links:** the .NET API and the irrigation project have no link yet; comments in `index.html` mark where to add them.

## Regenerating the CV PDF

Use a real browser print, not "Microsoft Print to PDF", which turns the text into images, so ATS systems can't read it and links stop working. With Playwright:

```js
await page.goto('file:///…/docs/CV_Dark_Uniwersalne.html', { waitUntil: 'networkidle' });
await page.pdf({ path: 'docs/Damian_Tomczyszyn_CV_Uniwersalne.pdf', format: 'A4', printBackground: true, tagged: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
```

Or open the HTML in Chrome, choose Print → Save as PDF, set margins to None and turn on Background graphics.

## Local preview

```sh
python3 -m http.server 8000
# open http://localhost:8000/
```

# Nathan Brubaker: Portfolio

Personal portfolio site, written in plain HTML, CSS and JavaScript with no framework or build step. Hosted on GitHub Pages.

**Live site:** https://nate-brubaker.github.io/PortfolioPage/

## Run locally

Open the folder in VS Code and start **Live Server**, or run:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Structure

```
index.html        All page content
css/style.css     Design tokens at the top (colors, fonts), then sections in page order
js/main.js        Progressive enhancements: pinned top bar, scroll reveals, mobile menu, accordion, highlights carousel, copy button
assets/           Photo, project screenshots, résumé PDF
```

## Deploy

Settings → Pages → Deploy from a branch → `main` / `(root)`.

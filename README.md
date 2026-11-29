# Fahim Bin Lokman · portfolio

A static, game-style portfolio (no framework, no build step). Netlify serves `site/` (see `netlify.toml`).

- `site/index.html`, `site/styles.css`, `site/main.js`: the page. Profile, quest log, skill tree and missions are
  plain data at the top of `main.js`.
- `site/apps/`: **managed by Jarvis**. When Sentry (my autonomous build agent) finishes an app, Jarvis rewrites
  `apps.json` and the screenshots here, commits only this folder and pushes; Netlify redeploys. Don't edit by hand.
- `site/assets/`, `site/files/`: images and the CV.

Run locally: `python -m http.server -d site 8080` and open http://localhost:8080.

Easter eggs: Bug Hunt (hero button), achievements (🏆), and ↑ ↑ ↓ ↓ ← → ← → B A.

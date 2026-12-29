# THE FONT FIGHT

*Not all fonts are created equal.*

Pit two typefaces against each other across readability, editorial columns, tiny text survival, lookalike glyphs, onion-skin overlays, dark mode contrast, voice & mood, logos, posters, use-cases, UI microcopy, real-world mockups, pairing previews, and a blind reveal.

Before every matchup, a popup asks which format you want:

- **Showcase (default):** Pure side-by-side comparison across **15 setups** — no quizzes, timers, or scores — ending with an **Automated Optical Check** (with an objective winner breakdown, Canvas guide diagrams, pixel-overlap masks, and a 1-click **Battle Card PNG** export).
- **Quiz:** The full interactive **10-round** battle with reading timer, comprehension checks, transcription tests, votes, radar chart, and final verdict.

Pick from a bundled snapshot of 520 popular Google Fonts (or type any exact Google Fonts family name to load it directly), upload your own `.woff2` / `.woff` / `.ttf` / `.otf` files, roll random rivals, or mix sources freely. Everything runs directly in your browser.

## Run locally

Since this uses ES modules and `fetch`, serve it over HTTP rather than opening `index.html` directly:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Privacy & storage

- Uploaded font files never leave your browser.
- Saving an uploaded font for future sessions uses **IndexedDB** only when you click **Save to My Collection**.
- Preferences, battle history, daily completion, and active session progress stay in **localStorage**.
- Shared URLs only encode Google Font names and settings — local uploads are never embedded or exposed.
- Use **Clear local data** in the footer at any time to wipe everything.

## Libraries

- [Chart.js](https://www.chartjs.org/) for battle charts and personality radar
- [Lucide](https://lucide.dev/) for interface icons
- [modern-screenshot](https://github.com/qq15725/modern-screenshot) for PNG verdict exports
- Fonts catalogue snapshot built from public Google Fonts metadata (no API key required)

## Author

Built by [Fahim Foysal](https://fahimfoysal.pro.bd/) · [GitHub](https://github.com/fahim-foysal-097)

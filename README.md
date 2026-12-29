# THE FONT FIGHT

*Not all fonts are created equal.*

Pit two typefaces against each other across ten rounds — readability, timed reading comprehension, tiny text survival, lookalike glyphs, personality, logos, posters, use-cases, UI microcopy, and a blind reveal.

Pick from a bundled snapshot of 520 popular Google Fonts (or type any exact Google Fonts family name to load it directly), upload your own `.woff2` / `.woff` / `.ttf` / `.otf` files, roll random rivals, or mix sources freely. Everything runs directly in your browser.

## Run locally

Since this uses ES modules and `fetch`, serve it over HTTP rather than opening `index.html` directly:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy to GitHub Pages

No build step required.

1. Push this repository to GitHub.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Choose `main` and `/ (root)`, then hit **Save**.
5. Your site will go live at `https://<username>.github.io/<repo>/`.

All asset paths are relative (`./`) and routing uses URL hashes (`#/setup`, `#/battle`, `#/results`), so repository subpaths work out of the box.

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

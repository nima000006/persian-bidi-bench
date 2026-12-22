# Persian Bidi Bench

A small offline React + TypeScript lab for testing how punctuation attached to a known LTR token renders inside a Persian RTL sentence. It compares three fictional dashboard messages: parcel tracking, a support ticket, and a release report. No accounts, service, network calls, real data or external fonts are required for the demo.

## Run without installing anything
Open `dist/Persian-Bidi-Bench.html` in Chrome or Edge. It also comes as a separate download. Click **اجرای آزمون مرورگر** to compare the two columns. Healthy isolation keeps the token's trailing punctuation to the right of its last LTR glyph.

## Windows PowerShell
Install Node.js 22+ if needed, then extract the ZIP, open PowerShell in this folder, and run:

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd run check
npm.cmd test
Start-Process .\dist\Persian-Bidi-Bench.html
```

The dependency and browser installation downloads require connectivity. Opening the bundled HTML does not. `npm run build` regenerates one standalone HTML file. On macOS/Linux omit the `.cmd` suffix; Linux may require Playwright OS dependencies. To use a pinned Chromium binary already installed for CI, set `CHROMIUM_EXECUTABLE` to its absolute executable path before running tests.

## What the regression actually tests
1. The raw and isolated examples have **identical `textContent`**. This rules out accidentally fixing the fixture by changing its visible string or by inserting hidden directional controls.
2. Browser `Range` geometry locates the last glyph and the trailing punctuation. For each of the three known-LTR tokens, the punctuation is to the left without isolation and to the right with isolation, on the same line.
3. A negative-control test removes the tracking example's `bdi` while keeping the text; the app marks that formerly passing example as failed.
4. The built file opens directly, runs by keyboard, fits a 320px viewport, and makes no HTTP requests.

The examples deliberately attach punctuation to the token, not to the Persian phrase. The correct placement depends on punctuation ownership; this is not a rule to wrap or move every mark in real text. `dir="ltr"` is intentional for these known-LTR identifiers. For unknown mixed-language input, review `dir="auto"` and [W3C's inline bidi guidance](https://www.w3.org/International/articles/inline-bidi-markup/). Geometry tests are not a substitute for browser, font or assistive technology coverage. Screen readers and clipboard behavior are not tested.

These are deliberately synthetic examples, not reproductions or fixes for a third-party application. There are no live services or backend dependencies.

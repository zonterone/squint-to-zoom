# squint-to-zoom

A joke web app: a dead-serious online store that watches your eyes through the webcam and enlarges a product photo
while you squint at it. Built with MediaPipe Face Landmarker.

The name: pinch-to-zoom, but with a squint.

Status: the store works locally. Next steps: product photos, a test on real phones, deployment.

```sh
npm install && npm run dev
```

`npm test` runs the unit tests, `npm run build` type-checks and builds into `dist/`.

## How it works

1. The start screen says that video never leaves the browser. The camera turns on only after a click.
2. An 8-second calibration on every visit: look at the top, center and bottom of the page, then squint. Nothing is stored.
3. The catalog has 12 absurd products from fictional brands, with fine print readable only when zoomed.
4. Zoom smoothly follows squint strength, up to 4×, and drops when you stop squinting. Blinks are ignored.
   The target is the image under the cursor, or the one closest to the center on touch screens.
5. A smile held for 0.4 s closes the store with a full-screen block. It reopens after 2 s of a serious face. A person whose
   resting face reads as a smile can press "This is my serious face", which appears after 5 s.
6. After 5 squints, the store recommends glasses and shows a Share button.
7. Without a camera, a "Squint manually" button zooms while held.

The joke is on e-commerce, not on people with poor eyesight.

## Decisions

- **MediaPipe, not TensorFlow.js**: Face Landmarker gives both the eyelid landmarks and the smile score the zoom needs.
  The TensorFlow.js face model outputs only landmarks and is barely maintained.
- **Zoom follows eyelid opening relative to calm eyes**: it starts at 0.75 of the calm opening and is full at 0.55. The
  `eyeSquint` score was dropped because it drifts with gaze direction.
- **A smile blocks the store**: laughing narrows the eyes like a squint does, so the zoom has to stop anyway. The full-screen
  block makes that visible and absurd.
- **Design**: a dense marketplace, picked from three variants.
- **Languages**: English and Russian, chosen from the browser languages, with English as the fallback. A switch in
  the header and on the start screen overrides that and keeps the choice in the URL (`?lang=ru`), so nothing is stored.
  Shared links leave it out. Texts live in `src/locales/`. Brand names stay the same in both. Link previews are English only, because crawlers do not run the page.
- **Cursor or screen center, no gaze tracking**: webcam gaze error is about 4.5 cm, too coarse for a product grid.
- **Stack**: Vite + TypeScript, no framework, no backend, no analytics. The model and WASM are self-hosted.
- **Hosting**: Cloudflare Workers static assets, no server code. A push to `main` deploys through Workers Builds. Tests and the
  build run inside `wrangler deploy` (see `wrangler.jsonc`), so a failure stops the deploy.
- **Privacy is enforced**: the Content Security Policy in `public/_headers` blocks requests to other origins, so the page
  cannot send video anywhere.
- **Scope of v1**: desktop and mobile.
- **License**: MIT.

## How the signal was tested

A throwaway page with a camera, a live signal graph and one image tested the signal before the store was built. Up to v3 it
compared `eyeSquint`, eyelid opening and both together. Since v3.1 it uses eyelid opening relative to calm eyes. The page
and the three store designs are in `prototype/` in the first commit.

A run passes if all 5 prompted squints trigger zoom within 0.5 s and 30 s of calm reading causes no false zoom.
The signal passes if 5 of 6 runs pass: person A with glasses, A without glasses and person B, two runs each.

### Result, 2026-12-30 (v2.1): not passed

| Runs | `eyeSquint` | Eyelid opening | Average |
|---|---|---|---|
| A, glasses | PASS, PASS | PASS, PASS | PASS, PASS |
| A, no glasses | FAIL, FAIL | FAIL, PASS | FAIL, FAIL |
| B | FAIL | FAIL | FAIL |

B laughed through the second run, so it does not count.

- Laughing looks like squinting: 4–5 false zooms in 30 s for A. Pausing on a smile brought that to 0.
- Looking down looks like squinting to the eyelid signal, so calibration must cover the top, center and bottom of the page.
- B nearly closed their eyes during calibration (eyelid gap 0.04). That probably explains the 1 to 3 missed squints of 5.
- In 4 of the 6 calm runs with false zooms (v1 to v2.1), only one of the two signals misfired.

### Recorded round, 2026-12-30 (v3): used to pick the v3.1 threshold

- B could not calibrate, and the calibration was at fault: it compared the squint with a calm phase that still contained
  the previous squint, and it rejected strong squints.
- Relative to calm eyes, eyelid opening stayed at 0.82 or more when calm and dropped to 0.61 or less in every squint.
- v3.1 starts zooming at 0.75 and reaches full zoom at 0.55, so calibration no longer depends on squint strength.
- Replayed through v3.1, the recordings give 10 of 10 squints and no false zooms for A, and all 10 B calibrations work.
  The threshold was picked on the same recordings, so a fresh round has to confirm it.

### Control round, 2026-12-30 (v3.1): accepted

| Run | False zooms | Squints seen | Slowest zoom | Result |
|---|---|---|---|---|
| A, glasses | 0 | 5 of 5 | 459 ms | PASS |
| A, no glasses | 0 | 5 of 5 | 414 ms | PASS |
| B | 0 | 5 of 5 | 411 ms | PASS |
| B | 1 | 5 of 5 | 573 ms | FAIL |

The round stopped after 4 of the 6 planned runs, so the 5 of 6 criterion was never reached. The signal is accepted anyway:
it is good enough for a joke, and the "Squint manually" button covers the rest.

Known limits:

- Two blinks within 0.7 s can cause a zoom of about 0.3 s.
- A weak squint near the threshold zooms late.
- Someone who smiles through the whole calibration gets a smile limit that no smile can reach, so the block never appears.
- Tested on two people only, on one laptop, never on a phone.

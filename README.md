# squint-to-zoom

A joke web app: a dead-serious online store that watches your eyes through the webcam and enlarges a product photo
while you squint at it. Built with MediaPipe Face Landmarker.

The name: pinch-to-zoom, but with a squint.

Live: https://squint-to-zoom.zonterone.workers.dev

Status: deployed. Next steps: a test on real phones and from Russia, product photos.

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

## Known limits

- Two blinks within 0.7 s can cause a zoom of about 0.3 s.
- A weak squint near the threshold zooms late.
- Someone who smiles through the whole calibration gets a smile limit that no smile can reach, so the block never appears.
- Tested on two people only, on one laptop, never on a phone.

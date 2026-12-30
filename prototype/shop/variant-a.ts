import { art } from './art'
import { copy, glasses, products, type Product } from './content'
import type { Screen, Variant } from './shop'

const FIELDS = [
  ['#d8e5ea', '#14323b'], ['#f3cdbc', '#5a1a10'], ['#1f3b33', '#e9f3ee'], ['#ecdca9', '#4a3608'],
  ['#cfd9c6', '#243020'], ['#c9d3ee', '#1a2a5a'], ['#5b2b1c', '#fbe9d6'], ['#f1ddea', '#4b1d3e'],
  ['#b9c6cf', '#17222a'], ['#2c3f6b', '#e9eefb'], ['#3b1f33', '#f8dfe9'], ['#e4e2da', '#1d1d1f'],
]

const css = `
  :root:has(.A) { scroll-snap-type: y mandatory; }
  .A { font: 15px/1.5 'Avenir Next', 'Segoe UI', sans-serif; }
  .A h1, .A h2 { font-family: 'Bodoni 72', Didot, 'Playfair Display', Georgia, serif; font-weight: 400; line-height: .95; letter-spacing: -.02em; margin: 0; text-wrap: balance; }
  .A header { position: fixed; inset: 0 0 auto; z-index: 3; display: flex; justify-content: space-between; padding: 24px 6vw; color: #fff; mix-blend-mode: difference; }
  .A .vitrine { position: relative; min-height: 100svh; display: grid; grid-template-columns: 1.15fr 1fr; align-items: center; justify-items: center; gap: 32px; padding: 96px 6vw; background: var(--field); color: var(--ink); scroll-snap-align: start; overflow: clip; }
  .A .words { justify-self: start; max-width: 620px; }
  .A .vitrine h2 { font-size: clamp(48px, 8vw, 116px); }
  .A .tagline { font-size: 19px; max-width: 32ch; margin: 24px 0; }
  .A .price { display: flex; gap: 24px; align-items: center; }
  .A button { font: inherit; color: inherit; background: none; border: 1px solid currentColor; border-radius: 99px; padding: 11px 22px; cursor: pointer; }
  .A button.main { background: var(--ink); color: var(--field); border-color: var(--ink); }
  .A .full { min-height: 100svh; background: var(--field); color: var(--ink); display: grid; align-content: center; padding: 96px 6vw; }
  .A .full h1 { font-size: clamp(56px, 13vw, 210px); }
  .A .full p { font-size: 21px; max-width: 42ch; margin: 28px 0 0; }
  .A .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
  .A .fitting { position: relative; min-height: 100svh; background: #1f3b33; color: #e9f3ee; }
  .A .fitting h1 { position: absolute; left: 6vw; right: 6vw; text-align: center; font-size: clamp(36px, 6vw, 88px); top: 11vh; transition: top .5s; }
  .A .fitting[data-step='1'] h1, .A .fitting[data-step='3'] h1, .A .fitting[data-step='4'] h1 { top: 42vh; }
  .A .fitting[data-step='2'] h1 { top: 74vh; }
  .A .smile { position: fixed; inset: 0; z-index: 4; display: grid; place-content: center; text-align: center; background: #14323b; color: #d8e5ea; }
  .A .smile h1 { font-size: clamp(48px, 10vw, 150px); }
  .A .smile p { font-size: 21px; }
  .A footer { padding: 28px 6vw 96px; background: #1d1d1f; color: #e4e2da; }
  @media (max-width: 700px) { .A .vitrine { grid-template-columns: 1fr; align-content: center; padding-top: 72px; } .A .vitrine .art { order: -1; } .A .tagline { margin: 12px 0; } }
`

const header = `<header><span>${copy.store}</span><span>${copy.motto}</span></header>`
const width = () => (innerWidth < 700 ? 230 : 320)

const vitrine = (product: Product, index: number, words = '') => `
  <section class="vitrine" style="--field:${FIELDS[index % 12][0]};--ink:${FIELDS[index % 12][1]}">
    <div class="words">${words}<h2>${product.name}</h2><p class="tagline">${product.tagline}</p>
      <div class="price"><button class="main">Add to bag</button><span>${product.price}</span></div></div>
    ${art(product, width())}
  </section>`

const shop = () => `${header}${products.map((product, index) => vitrine(product, index)).join('')}<footer>${copy.footer}</footer>`

export const variantA: Variant = {
  name: 'Vitrine',
  css,
  render: (screen: Screen) =>
    ({
      start: () => `${header}<section class="full" style="--field:#f3cdbc;--ink:#5a1a10"><h1>${copy.start.title}</h1>
        <p>${copy.start.body} ${copy.start.privacy}</p>
        <div class="actions"><button class="main">${copy.start.accept}</button><button>${copy.start.manual}</button></div></section>`,
      calibrate: () => `${header}<section class="fitting" data-calibration><h1 data-step-text></h1></section>`,
      shop,
      smile: () => `${shop()}<div class="smile"><h1>${copy.smile.title}</h1><p>${copy.smile.body}</p></div>`,
      finale: () => `${header}${vitrine(glasses, 5, `<p class="tagline">${copy.finale.title}<br>${copy.finale.body}</p>`).replace(
        '<button class="main">Add to bag</button>',
        `<button class="main">${copy.finale.share}</button>`,
      )}`,
    })[screen](),
}

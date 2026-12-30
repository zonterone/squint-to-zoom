import { art } from './art'
import { copy, glasses, products, type Product } from './content'
import type { Screen, Variant } from './shop'

const css = `
  .C { font: 16px/1.4 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #0d0f12; background: #e6eaed; min-height: 100vh; padding: 0 28px 96px; }
  .C h1 { font-size: clamp(34px, 5vw, 72px); line-height: 1; letter-spacing: -.035em; margin: 0; font-weight: 700; text-wrap: balance; }
  .C .head { display: flex; justify-content: space-between; align-items: end; gap: 24px; padding: 28px 0 20px; border-bottom: 3px solid; }
  .C .head p { margin: 0; text-align: right; }
  .C .sale { display: grid; grid-template-columns: minmax(0, 1fr) 460px; gap: 40px; }
  .C ol { list-style: none; margin: 0; padding: 0; }
  .C .lot { width: 100%; font: inherit; color: inherit; background: none; border: 0; border-bottom: 1px solid #0d0f1233; text-align: left; cursor: pointer; display: grid; grid-template-columns: 44px 1fr 1fr 64px; gap: 12px; align-items: baseline; padding: 11px 0; }
  .C .lot b { font-size: 21px; letter-spacing: -.015em; } .C .lot span:last-child { text-align: right; }
  .C .lot[aria-current='true'] { color: #d32a12; border-color: currentColor; }
  .C .lot:focus-visible { outline: 2px solid #d32a12; }
  .C .plate { position: sticky; top: 16px; align-self: start; padding-top: 20px; }
  .C .plate figure { margin: 0; background: #fff; padding: 24px; display: grid; justify-items: center; }
  .C .plate figcaption { margin-top: 12px; display: flex; justify-content: space-between; gap: 16px; }
  .C .terms { max-width: 900px; padding-top: 28px; } .C .terms li { display: grid; grid-template-columns: 44px 1fr; font-size: 21px; padding: 14px 0; border-bottom: 1px solid #0d0f1233; }
  .C .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 28px; } .C .actions button { font: inherit; font-weight: 700; padding: 15px 24px; border: 2px solid #0d0f12; background: none; cursor: pointer; }
  .C .actions .main { background: #d32a12; border-color: #d32a12; color: #fff; }
  .C .fitting { position: relative; height: 100vh; } .C .fitting div { position: absolute; left: 0; right: 0; top: 8vh; border-top: 3px solid; padding-top: 14px; transition: top .4s; }
  .C .fitting[data-step='1'] div, .C .fitting[data-step='3'] div, .C .fitting[data-step='4'] div { top: 42vh; } .C .fitting[data-step='2'] div { top: 74vh; }
  .C .notice { position: sticky; top: 0; z-index: 4; margin: 0 -28px; padding: 20px 28px; background: #d32a12; color: #fff; display: flex; gap: 24px; align-items: baseline; } .C .notice b { font-size: 30px; letter-spacing: -.02em; }
  .C .sold { opacity: .35; text-decoration: line-through; }
  .C footer { padding-top: 24px; }
  @media (max-width: 900px) { .C { padding: 0 14px 96px; } .C .notice { margin: 0 -14px; } .C .sale { grid-template-columns: minmax(0, 1fr); gap: 0; } .C .plate { order: -1; top: 0; background: #e6eaed; z-index: 2; padding: 12px 0; } .C .plate figure { padding: 10px; } .C .lot { grid-template-columns: 32px 1fr 52px; } .C .lot span:nth-child(3) { display: none; } .C .head p { display: none; } }
`

const lotNumber = (index: number) => String(index + 1).padStart(2, '0')
const head = `<div class="head"><h1>${copy.store}</h1><p>Sale 001: Small Details<br>12 lots, viewed from too far away</p></div>`

const plate = (product: Product, label: string) =>
  `<figure>${art(product, innerWidth < 900 ? 190 : 330)}</figure><figcaption><span><b>${label}</b> ${product.tagline}</span><span>${product.brand}</span></figcaption>`

const lots = (isOver = false) => products
  .map((product, index) => `<li><button class="lot ${isOver ? 'sold' : ''}" data-lot="${index}" aria-current="${!isOver && index === 0}">
    <span>${lotNumber(index)}</span><b>${product.name}</b><span>${product.provenance}</span><span>${product.price}</span></button></li>`)
  .join('')

const shop = () => `${head}<div class="sale"><ol>${lots()}</ol><div class="plate" data-plate>${plate(products[0], 'Lot 01')}</div></div><footer>${copy.footer}</footer>`

export const variantC: Variant = {
  name: 'Auction',
  css,
  render: (screen: Screen) =>
    ({
      start: () => `${head}<div class="terms"><h1>${copy.start.title}</h1><ol>
        <li><span>1</span>${copy.start.body}</li><li><span>2</span>${copy.start.privacy}</li><li><span>3</span>The auctioneer may ask you to stop smiling.</li></ol>
        <div class="actions"><button class="main">${copy.start.accept}</button><button>${copy.start.manual}</button></div></div>`,
      calibrate: () => `<section class="fitting" data-calibration><div><p>${copy.calibration.title}</p><h1 data-step-text></h1></div></section>`,
      shop,
      smile: () => `<div class="notice"><b>${copy.smile.title}</b><span>${copy.smile.body}</span></div>${shop()}`,
      finale: () => `${head}<div class="sale"><ol>${lots(true)}<li><button class="lot" aria-current="true"><span>13</span><b>${glasses.name}</b><span>${glasses.provenance}</span><span>${glasses.price}</span></button></li></ol>
        <div class="plate"><h1>${copy.finale.title}</h1><p>${copy.finale.body}</p>${plate(glasses, 'Lot 13')}<div class="actions"><button class="main">${copy.finale.share}</button></div></div></div>`,
    })[screen](),
  mount(root) {
    const plateElement = root.querySelector('[data-plate]')
    if (!plateElement) return
    const select = ({ target }: Event) => {
      const lot = (target as Element).closest<HTMLElement>('[data-lot]')
      if (!lot || lot.ariaCurrent === 'true') return
      root.querySelector('[aria-current=true]')!.ariaCurrent = 'false'
      lot.ariaCurrent = 'true'
      const index = Number(lot.dataset.lot)
      plateElement.innerHTML = plate(products[index], `Lot ${lotNumber(index)}`)
    }
    for (const type of ['pointerover', 'focusin', 'click']) root.querySelector('ol')!.addEventListener(type, select)
  },
}

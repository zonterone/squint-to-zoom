import { art } from './art'
import { copy, glasses, products, type Product } from './content'
import type { Screen, Variant } from './shop'

const css = `
  .B { font: 13px/1.4 Arial, Helvetica, sans-serif; color: #1c1c28; background: #f1f1f4; min-height: 100vh; padding-bottom: 80px; }
  .B button { font: inherit; cursor: pointer; }
  .B .strip { background: #d8ff3e; padding: 6px 16px; text-align: center; font-weight: 700; }
  .B .top { background: #4b1fd1; color: #fff; display: flex; gap: 16px; align-items: center; padding: 12px 16px; }
  .B .top b { font-size: 21px; white-space: nowrap; }
  .B .search { flex: 1; background: #fff; color: #6b6b7b; border-radius: 6px; padding: 10px 12px; }
  .B nav { background: #3a16a8; color: #fff; display: flex; gap: 20px; padding: 8px 16px; overflow: hidden; white-space: nowrap; }
  .B .page { display: grid; grid-template-columns: 180px 1fr; gap: 16px; padding: 16px; max-width: 1380px; margin: auto; }
  .B aside { background: #fff; border-radius: 8px; padding: 14px; align-self: start; }
  .B aside h3 { font-size: 13px; margin: 14px 0 4px; } .B aside h3:first-child { margin-top: 0; }
  .B aside label { display: block; padding: 2px 0; }
  .B .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 12px; }
  .B .card { position: relative; background: #fff; border-radius: 8px; padding: 12px; display: flex; flex-direction: column; }
  .B .card .art { align-self: center; margin: 22px 0 8px; }
  .B .badge { position: absolute; left: 0; top: 10px; background: #ff3d6e; color: #fff; font-weight: 700; padding: 3px 8px; border-radius: 0 4px 4px 0; }
  .B h2 { font-size: 15px; margin: 0; } .B .by, .B .meta { color: #62627a; }
  .B .cost { font-size: 22px; font-weight: 700; margin: 6px 0 2px; }
  .B .buy { margin-top: auto; background: #d8ff3e; border: 0; border-radius: 99px; padding: 10px; font-weight: 700; }
  .B .shade { position: fixed; inset: 0; background: #1c1c2899; z-index: 6; }
  .B .modal { position: fixed; z-index: 7; background: #fff; border-radius: 12px; padding: 24px; width: min(560px, calc(100vw - 32px)); left: 50%; translate: -50% 0; box-shadow: 0 20px 60px #0006; }
  .B .consent { bottom: 72px; }
  .B .modal h1 { font-size: 24px; margin: 0 0 8px; } .B .modal p { font-size: 15px; margin: 0 0 12px; }
  .B .choice { display: flex; justify-content: space-between; border-top: 1px solid #e3e3ea; padding: 10px 0; }
  .B .actions { display: flex; gap: 8px; } .B .actions button { flex: 1; padding: 13px; border-radius: 8px; border: 1px solid #4b1fd1; background: #fff; color: #4b1fd1; font-weight: 700; font-size: 15px; }
  .B .actions button.main { background: #4b1fd1; color: #fff; }
  .B .fitting { top: 6vh; transition: top .4s; text-align: center; }
  .B .fitting[data-step='1'], .B .fitting[data-step='3'], .B .fitting[data-step='4'] { top: 38vh; } .B .fitting[data-step='2'] { top: 68vh; }
  .B .bar { height: 8px; background: #e3e3ea; border-radius: 9px; overflow: hidden; } .B .bar i { display: block; height: 100%; width: 20%; background: #4b1fd1; transition: width .4s; }
  .B [data-step='1'] .bar i { width: 40%; } .B [data-step='2'] .bar i { width: 60%; } .B [data-step='3'] .bar i { width: 80%; } .B [data-step='4'] .bar i { width: 100%; }
  .B .toast { position: sticky; top: 0; z-index: 8; background: #ff3d6e; color: #fff; padding: 16px; text-align: center; font-size: 18px; }
  .B .also { max-width: 900px; margin: 24px auto; background: #fff; border-radius: 12px; padding: 24px; display: grid; grid-template-columns: 1fr 260px; gap: 24px; align-items: center; }
  .B .also h1 { font-size: 34px; margin: 0; } .B .also p { font-size: 17px; }
  .B footer { text-align: center; color: #62627a; padding: 16px; }
  @media (max-width: 700px) { .B .page { grid-template-columns: 1fr; padding: 8px; } .B aside { display: none; } .B .grid { grid-template-columns: 1fr 1fr; gap: 8px; } .B .search { display: none; } .B .also { grid-template-columns: 1fr; margin: 8px; } }
`

const top = `<div class="strip">FREE SHIPPING on orders we do not ship</div>
  <div class="top"><b>${copy.store}</b><div class="search">Search 12 products, most of them real</div><span>Bag (0)</span></div>
  <nav><span>Today’s Regrets</span><span>Empty Jars</span><span>Single Socks</span><span>Smart Rocks</span><span>Things With One Leg</span><span>Returns (popular)</span></nav>`

const card = (product: Product, action = 'Add to bag') => `
  <article class="card"><span class="badge">${product.badge}</span>${art(product, innerWidth < 700 ? 140 : 180)}
    <h2>${product.name}</h2><span class="by">by ${product.brand}</span><div class="cost">${product.price}</div>
    <p class="meta">${product.delivery}</p><button class="buy">${action}</button></article>`

const filters = `<aside><h3>Number of legs</h3><label><input type="checkbox"> 1 (1)</label><label><input type="checkbox"> 0 (11)</label>
  <h3>Opens something</h3><label><input type="checkbox"> Yes (0)</label><label><input type="checkbox"> No (12)</label>
  <h3>Usefulness</h3><label><input type="checkbox"> Decorative (12)</label><label><input type="checkbox"> Emotional (4)</label>
  <h3>Fine print</h3><label><input type="checkbox" checked disabled> Yes (12)</label></aside>`

const shop = () => `${top}<div class="page">${filters}<div class="grid">${products.map((product) => card(product)).join('')}</div></div><footer>${copy.footer}</footer>`

export const variantB: Variant = {
  name: 'Marketplace',
  css,
  render: (screen: Screen) =>
    ({
      start: () => `${shop()}<div class="shade"></div><div class="modal consent"><h1>We value your squint</h1><p>${copy.start.body} ${copy.start.privacy}</p>
        <div class="choice"><span>Strictly necessary squinting</span><b>Always on</b></div><div class="choice"><span>Analytical squinting</span><b>We don’t do that</b></div>
        <div class="actions"><button>${copy.start.manual}</button><button class="main">${copy.start.accept}</button></div></div>`,
      calibrate: () => `${shop()}<div class="shade"></div><div class="modal fitting" data-calibration><p>${copy.calibration.title}</p><h1 data-step-text></h1><div class="bar"><i></i></div></div>`,
      shop,
      smile: () => `<div class="toast"><b>${copy.smile.title}</b> ${copy.smile.body}</div>${shop()}`,
      finale: () => `${top}<section class="also"><div><h1>${copy.finale.title}</h1><p>${copy.finale.body}</p></div>${card(glasses, copy.finale.share)}</section>`,
    })[screen](),
}

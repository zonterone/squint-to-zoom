import { catalog } from './catalog.ts'
import { locales, type ProductId, type Text } from './i18n.ts'
import { SANS, wrap } from './lettering.ts'

const STORE = 'Fine & Print'
const PRINT_PX = 3.7
const LINE_HEIGHT = 1.38

export function renderStore(text: Text) {
  const { shop } = text
  return `
    <div class="strip">${shop.strip}</div>
    <header><b>${STORE}</b><div class="search">${shop.search}</div>${renderLanguageSwitch(text)}<span>${shop.bag}</span></header>
    <nav>${shop.departments.map((department) => `<span>${department}</span>`).join('')}</nav>
    <main></main>
    <footer>${shop.footer}</footer>
    <button class="squint">${shop.squint}</button>`
}

export function renderLanguageSwitch(text: Text) {
  return Object.entries(locales)
    .filter(([, { language }]) => language !== text.language)
    .map(([code, { language }]) => `<button class="language" data-locale="${code}" lang="${code}">${language}</button>`)
    .join('')
}

export function renderCatalog(text: Text) {
  const ids = (Object.keys(catalog) as ProductId[]).filter((id) => id !== 'glasses')
  return `
    <div class="page">
      <aside>${text.filters.map(renderFilter).join('')}</aside>
      <div class="grid">${ids.map((id) => renderCard(text, id, `<button data-buy>${text.shop.addToBag}</button>`)).join('')}</div>
    </div>`
}

export function renderFinale(text: Text, squints: number) {
  const { finale } = text
  return `
    <section class="finale">
      <div>
        <h1>${finale.title(squints)}</h1>
        <p>${finale.body}</p>
        <button data-close>${finale.close}</button>
      </div>
      ${renderCard(text, 'glasses', `<button data-share>${finale.share}</button>`)}
    </section>`
}

function renderFilter({ name, options }: Text['filters'][number], index: number, { length }: Text['filters']) {
  const state = index === length - 1 ? 'checked disabled' : ''
  return `<h3>${name}</h3>${options.map((option) => `<label><input type="checkbox" ${state}> ${option}</label>`).join('')}`
}

function renderCard({ shop, products }: Text, id: ProductId, action: string) {
  const { name, badge, tagline, price, delivery } = products[id]
  return `
    <article class="card">
      <span class="badge">${badge}</span>
      ${renderPhoto(products[id], id)}
      <h2>${name}</h2>
      <span class="muted">${shop.by} ${catalog[id].brand}</span>
      <p>${tagline}</p>
      <div class="price">${price}</div>
      <p class="muted">${delivery}</p>
      ${action}
    </article>`
}

function renderPhoto({ name, finePrint, labels }: Text['products'][ProductId], id: ProductId) {
  const { printBox, ink = '#000', drawing } = catalog[id]
  const width = innerWidth < 700 ? 140 : 180
  const size = (PRINT_PX * 200) / width
  const lines = finePrint.flatMap((sentence) => wrap(sentence, printBox.width / size))
  const print = lines.map(
    (line, index) => `<tspan x="${printBox.x}" y="${printBox.y + size * (1 + index * LINE_HEIGHT)}">${line}</tspan>`,
  )
  return `
    <div class="photo" style="width:${width}px">
      <svg viewBox="0 0 200 240" role="img" aria-label="${name}. ${finePrint.join(' ')}" font-family="${SANS}">
        ${drawing(labels)}
        <text class="print" font-size="${size}" text-anchor="middle" fill="${ink}">${print.join('')}</text>
      </svg>
    </div>`
}

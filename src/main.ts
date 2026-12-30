import { openCamera } from './camera.ts'
import { locales, pickLocale, type Locale, type Text } from './i18n.ts'
import { renderCatalog, renderFinale, renderLanguageSwitch, renderStore } from './shop.ts'
import {
  MAX_ZOOM,
  ZOOMED_IN_SCALE,
  calibrate,
  createSeriousness,
  createZoom,
  hasClearSquint,
  isSmiling,
  opennessOf,
  smileLimitFor,
  type Calibration,
  type Reading,
} from './squint.ts'
import { zoomPhoto } from './zoom.ts'

const SQUINTS_BEFORE_FINALE = 5
const MIN_READINGS = 5
const DONE_MESSAGE_MS = 1800
const FITTING_STEPS = [
  { message: 'top', heightPercent: 4, reactionMs: 1000, readMs: 1000 },
  { message: 'center', heightPercent: 50, reactionMs: 500, readMs: 1000 },
  { message: 'bottom', heightPercent: 96, reactionMs: 500, readMs: 1000 },
  { message: 'squint', heightPercent: 50, reactionMs: 1000, readMs: 2000 },
] as const

const app = document.getElementById('app')!
const dialog = document.querySelector('dialog')!

let text: Text
let isFinale = false
let onReading: (at: number, reading: Reading | null) => void = () => {}
let stopCamera = () => {}
let squints = 0
let isSquinting = false

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const chosenLanguage = new URLSearchParams(location.search).get('lang') ?? ''
speak(pickLocale([chosenLanguage, ...navigator.languages]))
askForCamera()

function speak(locale: Locale) {
  text = locales[locale]
  document.documentElement.lang = locale
  document.title = text.title
  zoomPhoto(1)
  app.innerHTML = renderStore(text)
  showPage()
  if (dialog.matches('.consent[open]')) askForCamera()
}

function showPage() {
  app.querySelector('main')!.innerHTML = isFinale ? renderFinale(text, SQUINTS_BEFORE_FINALE) : renderCatalog(text)
}

function askForCamera() {
  const { kicker, title, body, choices, camera, manual } = text.start
  showDialog(
    'consent',
    `<div class="muted">${title}${renderLanguageSwitch(text)}</div><h1>${kicker}</h1><p>${body}</p>
    ${choices.map(([name, value]) => `<div class="choice"><span>${name}</span><b>${value}</b></div>`).join('')}
    <div class="actions"><button data-manual>${manual}</button><button class="primary" data-camera autofocus>${camera}</button></div>`,
  )
}

async function startCamera() {
  showDialog('fitting', `<p>${text.fitting.kicker}</p><h1>${text.fitting.loading}</h1>`)
  try {
    stopCamera = await openCamera({
      onReading: (at, reading) => onReading(at, reading),
      onLost: () => fail('noCamera'),
    })
  } catch (error) {
    console.error(error)
    return fail('noCamera')
  }
  await fit()
}

async function fit() {
  const { fitting } = text
  showDialog('fitting', `<p>${fitting.kicker}</p><h1></h1><div class="bar"><i></i></div>`)
  const readings: Reading[][] = []
  for (const [index, { message, heightPercent, reactionMs, readMs }] of FITTING_STEPS.entries()) {
    dialog.querySelector('h1')!.textContent = fitting[message]
    dialog.style.setProperty('--height', `${heightPercent}%`)
    fillBar((index + 1) / FITTING_STEPS.length)
    await wait(reactionMs)
    readings.push(await collect(readMs))
  }
  if (!dialog.matches('.fitting')) return
  if (readings.some(({ length }) => length < MIN_READINGS)) return fail('noFace')

  const squint = readings.pop()!
  const calibration = calibrate(readings, squint)
  if (!hasClearSquint(squint, calibration)) return fail('noSquint')

  dialog.querySelector('h1')!.textContent = fitting.done
  await wait(DONE_MESSAGE_MS)
  if (!dialog.matches('.fitting')) return
  dialog.close()
  openStore(calibration)
}

async function collect(ms: number) {
  const readings: Reading[] = []
  onReading = (_, reading) => reading && readings.push(reading)
  await wait(ms)
  onReading = () => {}
  return readings
}

function fail(reason: 'noCamera' | 'noFace' | 'noSquint') {
  onReading = () => {}
  zoomTo(1)
  const retry = reason === 'noCamera' ? 'data-camera' : 'data-fit'
  showDialog(
    'failure',
    `<p>${text.fitting.kicker}</p><h1>${text.fitting[reason]}</h1>
    <div class="actions"><button data-manual>${text.start.manual}</button><button class="primary" ${retry}>${text.fitting.again}</button></div>`,
  )
}

function openStore(calibration: Calibration) {
  const zoom = createZoom()
  const seriousness = createSeriousness()
  let lastSmile = 0

  onReading = (at, reading) => {
    lastSmile = reading?.smile ?? lastSmile
    const { level, isBlocked } = seriousness(at, !!reading && isSmiling(reading, calibration))
    if (isBlocked && !dialog.open) showSmileBlock()
    if (!isBlocked && dialog.open) dialog.close()
    if (isBlocked) fillBar(level)
    zoomTo(zoom(at, reading && !isBlocked ? opennessOf(reading, calibration) : 1))
  }

  function showSmileBlock() {
    const { title, body, meter, escape } = text.smile
    showDialog(
      'smile',
      `<h1>${title}</h1><p>${body}</p><div class="meter"><span>${meter}</span><div class="bar"><i></i></div></div>
      <button data-serious>${escape}</button>`,
    )
    dialog.querySelector<HTMLButtonElement>('[data-serious]')!.onclick = () => {
      calibration = { ...calibration, smileLimit: smileLimitFor(lastSmile) }
    }
  }
}

function squintManually() {
  stopCamera()
  onReading = () => {}
  dialog.close()
  document.body.classList.add('manual')
  document.addEventListener('keydown', (event) => {
    if (event.code !== 'Space' || (event.target as Element).matches('button, input')) return
    event.preventDefault()
    zoomTo(MAX_ZOOM)
  })
  document.addEventListener('keyup', ({ code }) => code === 'Space' && zoomTo(1))
  document.addEventListener('pointerdown', ({ target }) => isSquintButton(target) && zoomTo(MAX_ZOOM))
  document.addEventListener('contextmenu', (event) => isSquintButton(event.target) && event.preventDefault())
  for (const type of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(type, () => zoomTo(1))
}

function isSquintButton(target: EventTarget | null) {
  return !!(target as Element).closest('.squint')
}

function zoomTo(scale: number) {
  zoomPhoto(scale)
  if (scale > ZOOMED_IN_SCALE && !isSquinting) {
    isSquinting = true
    squints++
  }
  if (scale < ZOOMED_IN_SCALE && isSquinting) {
    isSquinting = false
    if (squints === SQUINTS_BEFORE_FINALE) goTo('finale')
  }
}

function goTo(page: 'catalog' | 'finale') {
  isFinale = page === 'finale'
  zoomPhoto(1)
  showPage()
  scrollTo(0, 0)
}

async function share(button: HTMLButtonElement) {
  const invitation = { text: text.finale.shareText, url: location.origin }
  if (navigator.share) return navigator.share(invitation).catch(() => {})
  await navigator.clipboard.writeText(`${invitation.text} ${invitation.url}`)
  button.textContent = text.finale.copied
}

function showDialog(kind: string, html: string) {
  dialog.className = kind
  dialog.innerHTML = html
  dialog.style.removeProperty('--height')
  if (!dialog.open) dialog.showModal()
}

function fillBar(share: number) {
  dialog.querySelector<HTMLElement>('.bar i')!.style.width = `${share * 100}%`
}

dialog.addEventListener('cancel', (event) => event.preventDefault())
document.addEventListener('click', ({ target, detail }) => {
  const isKeyboardClick = detail === 0
  if (!isKeyboardClick) (document.activeElement as HTMLElement).blur()
  const button = (target as Element).closest('button')
  if (!button) return
  const { dataset } = button
  if ('camera' in dataset) startCamera()
  if ('fit' in dataset) fit()
  if ('manual' in dataset) squintManually()
  if ('buy' in dataset) button.textContent = text.shop.refusal
  if ('share' in dataset) share(button)
  if ('close' in dataset) goTo('catalog')
  if (dataset.locale) {
    history.replaceState(null, '', `?lang=${dataset.locale}`)
    speak(dataset.locale as Locale)
  }
})

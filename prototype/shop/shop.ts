import { copy } from './content'
import { variantA } from './variant-a'
import { variantB } from './variant-b'
import { variantC } from './variant-c'
import { enableHoldToZoom } from './zoom'

const SCREENS = ['start', 'calibrate', 'shop', 'smile', 'finale'] as const
export type Screen = (typeof SCREENS)[number]
export type Variant = { name: string; css: string; render: (screen: Screen) => string; mount?: (root: HTMLElement) => void }

const STEP_MS = 1800
const variants: Record<string, Variant> = { A: variantA, B: variantB, C: variantC }
const app = document.getElementById('app')!
const switcher = document.getElementById('switcher')!
let stepTimer = 0

function current() {
  const params = new URLSearchParams(location.search)
  const variant = params.get('variant') ?? 'A'
  const screen = params.get('screen') as Screen
  return { variant: variant in variants ? variant : 'A', screen: SCREENS.includes(screen) ? screen : 'shop' }
}

function show(next: Partial<ReturnType<typeof current>>) {
  const { variant, screen } = { ...current(), ...next }
  history.replaceState(null, '', `?variant=${variant}&screen=${screen}`)
  const { name, css, render, mount } = variants[variant]
  app.className = variant
  app.innerHTML = `<style>${css}</style>${render(screen)}`
  scrollTo(0, 0)
  mount?.(app)
  playCalibration()
  switcher.innerHTML = `
    <button data-turn="-1" aria-label="Previous variant">←</button><b>${variant} (${name})</b><button data-turn="1" aria-label="Next variant">→</button>
    ${SCREENS.map((key) => `<button data-screen="${key}" aria-pressed="${key === screen}">${key}</button>`).join('')}
    <button data-squint>Hold to squint (or Space)</button>`
}

function turn(step: number) {
  const keys = Object.keys(variants)
  show({ variant: keys[(keys.indexOf(current().variant) + step + keys.length) % keys.length] })
}

function playCalibration() {
  clearInterval(stepTimer)
  const stage = app.querySelector<HTMLElement>('[data-calibration]')
  if (!stage) return
  const showStep = (step: number) => {
    stage.dataset.step = String(step)
    stage.querySelector('[data-step-text]')!.textContent = copy.calibration.steps[step]
  }
  let step = 0
  showStep(step)
  stepTimer = setInterval(() => {
    showStep(++step)
    if (step === copy.calibration.steps.length - 1) clearInterval(stepTimer)
  }, STEP_MS)
}

switcher.onclick = ({ target }) => {
  const { turn: step, screen } = (target as HTMLElement).dataset
  if (step) turn(Number(step))
  if (screen) show({ screen: screen as Screen })
}
document.addEventListener('keydown', ({ key, target }) => {
  if ((target as Element).matches('input')) return
  if (key === 'ArrowLeft') turn(-1)
  if (key === 'ArrowRight') turn(1)
})

enableHoldToZoom()
show({})

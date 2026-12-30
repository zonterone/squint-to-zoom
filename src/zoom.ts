import { MAX_ZOOM } from './squint.ts'

const RELEASED_SCALE = 1.02
const PRINT_MARGIN_PX = 8

let mouse: { x: number; y: number } | null = null
let zoomed: HTMLElement | null = null

document.addEventListener('pointermove', ({ pointerType, clientX, clientY }) => {
  mouse = pointerType === 'mouse' ? { x: clientX, y: clientY } : null
})
document.documentElement.addEventListener('pointerleave', () => (mouse = null))

export function zoomPhoto(scale: number) {
  if (scale > RELEASED_SCALE) zoomed ??= photoUnderMouse() ?? photoNearestToCenter()
  if (!zoomed) return

  const isReleased = scale <= RELEASED_SCALE
  zoomed.closest('.card')!.classList.toggle('zoomed', !isReleased)
  zoomed.style.scale = isReleased ? '' : String(scale)
  if (isReleased) zoomed = null
}

function photoUnderMouse() {
  const card = mouse && document.elementFromPoint(mouse.x, mouse.y)?.closest('.card')
  return card ? withOrigin(card.querySelector<HTMLElement>('.photo')!) : null
}

function photoNearestToCenter() {
  const [nearest] = [...document.querySelectorAll<HTMLElement>('.photo')].sort((a, b) => fromCenter(a) - fromCenter(b))
  return withOrigin(nearest)
}

function withOrigin(photo: HTMLElement) {
  const isStillShrinking = getComputedStyle(photo).scale !== 'none'
  if (isStillShrinking) return photo

  const { left, top, width, height } = photo.getBoundingClientRect()
  const print = photo.querySelector('.print')!.getBoundingClientRect()
  const x = originFor({ start: left, size: width, printStart: print.left, printEnd: print.right, viewport: innerWidth })
  const squintButtonTop = document.querySelector('.manual .squint')?.getBoundingClientRect().top
  const viewport = squintButtonTop ?? innerHeight
  const y = originFor({ start: top, size: height, printStart: print.top, printEnd: print.bottom, viewport })
  photo.style.transformOrigin = `${x}px ${y}px`
  return photo
}

type Axis = { start: number; size: number; printStart: number; printEnd: number; viewport: number }

function originFor({ start, size, printStart, printEnd, viewport }: Axis) {
  const growth = MAX_ZOOM - 1
  const keepsPhotoInView = (start / (viewport - size)) * size
  const keepsPrintStartInView = (start + (printStart - start) * MAX_ZOOM - PRINT_MARGIN_PX) / growth
  const keepsPrintEndInView = (start + (printEnd - start) * MAX_ZOOM - viewport + PRINT_MARGIN_PX) / growth
  return Math.min(keepsPrintStartInView, Math.max(keepsPrintEndInView, keepsPhotoInView))
}

function fromCenter(photo: Element) {
  const { left, top, width, height } = photo.getBoundingClientRect()
  return Math.hypot(left + width / 2 - innerWidth / 2, top + height / 2 - innerHeight / 2)
}

const MAX_ZOOM = 3
let hovered: Element | null = null
let zoomed: HTMLElement | null = null

export function enableHoldToZoom() {
  document.addEventListener('pointerover', ({ target }) => {
    const art = (target as Element).closest('.art')
    if (art) hovered = art
  })
  document.addEventListener('keydown', (event) => {
    if (event.code !== 'Space') return
    event.preventDefault()
    if (!event.repeat) zoomIn()
  })
  document.addEventListener('keyup', ({ code }) => code === 'Space' && zoomOut())
  document.addEventListener('pointerdown', ({ target }) => (target as Element).closest('[data-squint]') && zoomIn())
  for (const type of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(type, zoomOut)
}

function zoomIn() {
  const visible = [...document.querySelectorAll<HTMLElement>('.art')].filter((art) => {
    const { top, bottom } = art.getBoundingClientRect()
    return bottom > 0 && top < innerHeight
  })
  zoomed = visible.find((art) => art === hovered) ?? visible.sort((a, b) => fromCenter(a) - fromCenter(b))[0] ?? null
  if (!zoomed) return
  const { left, top, width, height } = zoomed.getBoundingClientRect()
  zoomed.style.transformOrigin = `${origin(left, width, innerWidth)}% ${origin(top, height, innerHeight)}%`
  zoomed.style.transform = `scale(${MAX_ZOOM})`
  zoomed.classList.add('zoomed')
}

function zoomOut() {
  if (!zoomed) return
  zoomed.style.transform = ''
  zoomed.classList.remove('zoomed')
  zoomed = null
}

function origin(start: number, size: number, viewport: number) {
  return Math.min(100, Math.max(0, (start / (viewport - size)) * 100))
}

function fromCenter(art: Element) {
  const { left, top, width, height } = art.getBoundingClientRect()
  return Math.hypot(left + width / 2 - innerWidth / 2, top + height / 2 - innerHeight / 2)
}

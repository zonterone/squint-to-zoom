export type Reading = { eyelidGap: number; smile: number }
export type Calibration = { calmGap: number; smileLimit: number }

export const MAX_ZOOM = 4
export const ZOOMED_IN_SCALE = 1.2
const ZOOM_STARTS_AT_OPENNESS = 0.75
const FULL_ZOOM_AT_OPENNESS = 0.55
const CLEAR_SQUINT_OPENNESS = 0.7
const MIN_SQUINT_SHARE = 0.2
const MEDIAN_WINDOW_MS = 700
const SMOOTHING_MS = 80
const SMILE_MARGIN = 0.2
const SERIOUSNESS_LOST_IN_MS = 400
const SERIOUSNESS_REGAINED_IN_MS = 2000

export function calibrate(calmByGazeHeight: Reading[][], squint: Reading[]): Calibration {
  const smiles = [...calmByGazeHeight.flat(), ...squint].map((reading) => reading.smile)
  return {
    calmGap: Math.min(...calmByGazeHeight.map((calm) => quantile(calm.map((reading) => reading.eyelidGap), 0.5))),
    smileLimit: smileLimitFor(quantile(smiles, 0.9)),
  }
}

export function smileLimitFor(restingSmile: number) {
  return restingSmile + SMILE_MARGIN
}

export function hasClearSquint(readings: Reading[], { calmGap }: Calibration) {
  const gaps = readings.map((reading) => reading.eyelidGap)
  return quantile(gaps, MIN_SQUINT_SHARE) < calmGap * CLEAR_SQUINT_OPENNESS
}

export function isSmiling(reading: Reading, { smileLimit }: Calibration) {
  return reading.smile > smileLimit
}

export function opennessOf(reading: Reading, calibration: Calibration) {
  return isSmiling(reading, calibration) ? 1 : reading.eyelidGap / calibration.calmGap
}

export function createZoom() {
  let recent: { at: number; openness: number }[] = []
  let scale = 1

  return (at: number, openness: number) => {
    const elapsed = at - (recent.at(-1)?.at ?? at)
    recent = [...recent.filter((sample) => at - sample.at < MEDIAN_WINDOW_MS), { at, openness }]
    // A median drops events shorter than half its window, so blinks under 350 ms never zoom; the price is 350 ms of lag.
    const steadyOpenness = quantile(recent.map((sample) => sample.openness), 0.5)
    const strength = clamp01(
      (ZOOM_STARTS_AT_OPENNESS - steadyOpenness) / (ZOOM_STARTS_AT_OPENNESS - FULL_ZOOM_AT_OPENNESS),
    )
    const target = 1 + strength * (MAX_ZOOM - 1)
    scale += (target - scale) * (1 - Math.exp(-elapsed / SMOOTHING_MS))
    return scale
  }
}

export function createSeriousness() {
  let level = 1
  let isBlocked = false
  let previousAt: number | null = null

  return (at: number, isSmiling: boolean) => {
    const elapsed = at - (previousAt ?? at)
    previousAt = at
    level = clamp01(level + (isSmiling ? -elapsed / SERIOUSNESS_LOST_IN_MS : elapsed / SERIOUSNESS_REGAINED_IN_MS))
    if (level === 0) isBlocked = true
    if (level === 1) isBlocked = false
    return { level, isBlocked }
  }
}

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

function quantile(values: number[], share: number) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.round((sorted.length - 1) * share)]
}

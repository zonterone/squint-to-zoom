import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  MAX_ZOOM,
  ZOOMED_IN_SCALE,
  calibrate,
  createSeriousness,
  createZoom,
  hasClearSquint,
  isSmiling,
  opennessOf,
} from './squint.ts'

const FRAME_MS = 33
const eyes = (eyelidGap: number, smile = 0) => ({ eyelidGap, smile })
const hold = (reading: ReturnType<typeof eyes>, frames = 30) => Array.from({ length: frames }, () => reading)
const calm = [hold(eyes(0.32)), hold(eyes(0.28)), hold(eyes(0.24))]

function play(durationMs: number, opennessAt: (ms: number) => number) {
  const zoom = createZoom()
  const scales = []
  for (let at = 0; at < durationMs; at += FRAME_MS) scales.push(zoom(at, opennessAt(at)))
  return scales
}

test('calibration measures openness against eyes looking down', () => {
  const calibration = calibrate(calm, hold(eyes(0.13)))
  assert.equal(calibration.calmGap, 0.24)
  assert.equal(opennessOf(eyes(0.12), calibration), 0.5)
})

test('calibration ignores blinks and accepts nearly closed eyes', () => {
  const blinking = [...hold(eyes(0.24), 25), ...hold(eyes(0.03), 5)]
  const calibration = calibrate([calm[0], calm[1], blinking], hold(eyes(0.04)))
  assert.equal(calibration.calmGap, 0.24)
  assert.ok(hasClearSquint(hold(eyes(0.04)), calibration))
})

test('calm eyes do not count as a squint', () => {
  assert.equal(hasClearSquint(hold(eyes(0.23)), calibrate(calm, hold(eyes(0.23)))), false)
})

test('a smile keeps the eyes open for the zoom', () => {
  const calibration = calibrate(calm, hold(eyes(0.13)))
  const laughing = eyes(0.12, 0.8)
  assert.ok(isSmiling(laughing, calibration))
  assert.equal(opennessOf(laughing, calibration), 1)
})

test('a held squint zooms in within half a second, fully, and releases', () => {
  const scales = play(4000, (ms) => (ms >= 1000 && ms < 2500 ? 0.5 : 1))
  const firstZoomMs = scales.findIndex((scale) => scale > ZOOMED_IN_SCALE) * FRAME_MS
  assert.ok(firstZoomMs - 1000 <= 500, `took ${firstZoomMs - 1000} ms`)
  assert.ok(Math.max(...scales) > MAX_ZOOM - 0.05)
  assert.ok(scales.at(-1)! < 1.01)
})

test('blinks do not zoom', () => {
  const scales = play(20_000, (ms) => (ms % 4000 > 2000 && ms % 4000 < 2250 ? 0.1 : 1))
  assert.equal(Math.max(...scales), 1)
})

test('a held smile closes the store until the face stays serious', () => {
  const seriousness = createSeriousness()
  const blockedAt = (at: number, isSmiling: boolean) => seriousness(at, isSmiling).isBlocked
  assert.equal(blockedAt(0, false), false)
  assert.equal(blockedAt(200, true), false)
  assert.equal(blockedAt(500, true), true)
  assert.equal(blockedAt(1500, false), true)
  assert.equal(blockedAt(1700, true), true)
  assert.equal(blockedAt(3800, false), false)
})

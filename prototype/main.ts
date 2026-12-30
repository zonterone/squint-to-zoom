import { FaceLandmarker, FilesetResolver, type NormalizedLandmark } from '@mediapipe/tasks-vision'
import {
  FULL_ZOOM_AT_OPENNESS,
  ZOOMED_IN_SCALE,
  ZOOM_STARTS_AT_OPENNESS,
  calibrate,
  createZoom,
  hasClearSquint,
  isSmiling,
  opennessOf,
  type Calibration,
  type Reading,
} from './signal'

const VERSION = 'v3.1'
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
const RIGHT_EYE = [33, 160, 158, 133, 153, 144]
const LEFT_EYE = [362, 385, 387, 263, 373, 380]
const COLORS = { eyelids: '#257de0', smile: '#f47230' }
const GRAPH_MS = 10_000
const MAX_LAG_MS = 500
const MIN_READINGS = 10
const SQUINT_PROMPTS = 5
const MAX_CALM_RETRIES = 12

type Frame = { at: number; reading: Reading | null; isPaused: boolean; openness: number; scale: number }
type Squint = { sincePrompt: number; sinceSignal: number } | 'early' | 'miss'
type FalseZoom = { second: number; smile: number }
type Trial = {
  person: string
  calibration: Calibration
  falseZooms?: FalseZoom[]
  pausedShare?: number
  squints?: Squint[]
  zoomsBetweenPrompts?: number
}
type Recording = { person: string; task: string; rows: (number | string | null)[][] }

const $ = <T extends Element>(id: string) => document.getElementById(id) as unknown as T
const video = $<HTMLVideoElement>('video')
const controls = $<HTMLFieldSetElement>('controls')
const startButton = $<HTMLButtonElement>('start')
const calmButton = $<HTMLButtonElement>('calm')
const squintButton = $<HTMLButtonElement>('squint')
const personInput = $<HTMLInputElement>('person')
const product = $<SVGElement>('product')
const readingText = $<HTMLElement>('reading')
const graph = $<HTMLCanvasElement>('graph').getContext('2d')!

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const trials: Trial[] = []
const recordings: Recording[] = []
let blendshapeNames: string[] = []
let recording: Recording | null = null
let calibration: Calibration | null = null
let zoom = createZoom()
let history: Frame[] = []
let onFrame: ((frame: Frame) => void) | null = null

startButton.onclick = async () => {
  startButton.disabled = true
  say('Loading the model and the camera…')
  try {
    const [landmarker, stream] = await Promise.all([
      FilesetResolver.forVisionTasks('/node_modules/@mediapipe/tasks-vision/wasm').then((wasm) =>
        FaceLandmarker.createFromOptions(wasm, {
          baseOptions: { modelAssetPath: MODEL_URL },
          runningMode: 'VIDEO',
          outputFaceBlendshapes: true,
        }),
      ),
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }),
    ])
    video.srcObject = stream
    await video.play()
    controls.disabled = false
    say('Sit as usual, then calibrate')
    watch(landmarker)
  } catch (error) {
    startButton.disabled = false
    say(`Could not start: ${error}`)
  }
}

$<HTMLButtonElement>('calibrate').onclick = () =>
  run('calibrate', async () => {
    calmButton.disabled = squintButton.disabled = true
    calibration = null
    zoom = createZoom()
    product.style.display = 'none'
    const calm = [
      await collect('Relax your eyes and look here', 2000, 1000),
      await collect('Now look here', 1500, 500, 42),
      await collect('And here', 1500, 500, 84),
    ]
    product.style.display = ''
    const squint = await collect('Now squint at the tiny text and hold', 3000, 1000)
    if ([...calm, squint].some((readings) => readings.length < MIN_READINGS)) return 'Face not visible. Calibrate again'

    const candidate = calibrate(calm, squint)
    if (!hasClearSquint(squint, candidate)) return 'No clear squint seen. Squint a bit harder and calibrate again'

    calibration = candidate
    trials.push({ person: personInput.value || `Person ${trials.length + 1}`, calibration })
    calmButton.disabled = squintButton.disabled = false
    return 'Relax, then squint at the label'
  })

calmButton.onclick = () =>
  run('calm', async () => {
    readingText.hidden = false
    product.style.display = 'none'
    say('Sit where the text is sharp and read at your own pace')
    await wait(2000)
    const falseZooms: FalseZoom[] = []
    const startedAt = performance.now()
    let frames = 0
    let pausedFrames = 0
    let wasZoomedIn = false
    await observe(30_000, ({ at, reading, isPaused, scale }) => {
      frames++
      if (isPaused) pausedFrames++
      const isZoomedIn = scale > ZOOMED_IN_SCALE
      if (isZoomedIn && !wasZoomedIn) falseZooms.push({ second: (at - startedAt) / 1000, smile: reading?.smile ?? 0 })
      wasZoomedIn = isZoomedIn
    })
    Object.assign(trials.at(-1)!, { falseZooms, pausedShare: pausedFrames / frames })
    readingText.hidden = true
    product.style.display = ''
    return 'Calm test done'
  })

squintButton.onclick = () =>
  run('squint', async () => {
    const squints: Squint[] = []
    let zoomsBetweenPrompts = 0
    let isZoomedIn = false
    let isSignalUp = false
    let signalRoseAt = 0
    const track = ({ at, openness, scale }: Frame) => {
      const isUp = openness < ZOOM_STARTS_AT_OPENNESS
      if (isUp && !isSignalUp) signalRoseAt = at
      isSignalUp = isUp
      isZoomedIn = scale > ZOOMED_IN_SCALE
    }
    const trackCalm = (frame: Frame) => {
      const wasZoomedIn = isZoomedIn
      track(frame)
      if (isZoomedIn && !wasZoomedIn) zoomsBetweenPrompts++
    }

    for (let prompt = 1; prompt <= SQUINT_PROMPTS; prompt++) {
      say(`${prompt}/${SQUINT_PROMPTS}. Look normally…`)
      await observe(2000 + Math.random() * 2000, trackCalm)
      for (let tries = 0; tries < MAX_CALM_RETRIES && isZoomedIn; tries++) await observe(500, trackCalm)

      say('SQUINT!')
      const promptedAt = performance.now()
      let found: Squint = isZoomedIn ? 'early' : 'miss'
      await observe(2000, (frame) => {
        track(frame)
        if (found === 'miss' && isZoomedIn)
          found = { sincePrompt: frame.at - promptedAt, sinceSignal: frame.at - signalRoseAt }
      })
      squints.push(found)
    }
    Object.assign(trials.at(-1)!, { squints, zoomsBetweenPrompts })
    return 'Squint test done'
  })

$<HTMLButtonElement>('save').onclick = () => {
  const columns = ['at', 'message', 'eyelidGap', ...blendshapeNames]
  const file = new Blob([JSON.stringify({ version: VERSION, columns, recordings })], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = `squint-recording-${Date.now()}.json`
  link.click()
}

async function run(name: string, task: () => Promise<string>) {
  controls.disabled = true
  recording = { person: personInput.value, task: name, rows: [] }
  recordings.push(recording)
  say(await task())
  recording = null
  controls.disabled = false
  $('results').textContent = trials.map(report).join('\n\n')
}

async function observe(ms: number, listener: (frame: Frame) => void) {
  onFrame = listener
  await wait(ms)
  onFrame = null
}

async function collect(message: string, ms: number, reactionMs: number, offsetVh = 0) {
  say(message, offsetVh)
  await wait(reactionMs)
  const readings: Reading[] = []
  await observe(ms - reactionMs, ({ reading }) => reading && readings.push(reading))
  return readings
}

function watch(landmarker: FaceLandmarker) {
  let seenVideoTime = -1
  requestAnimationFrame(function tick() {
    requestAnimationFrame(tick)
    if (video.currentTime === seenVideoTime) return
    seenVideoTime = video.currentTime

    const at = performance.now()
    const { faceLandmarks, faceBlendshapes } = landmarker.detectForVideo(video, at)
    const blendshapes = faceBlendshapes[0]?.categories ?? []
    const scoreOf = (name: string) => blendshapes.find(({ categoryName }) => categoryName === name)?.score ?? 0
    const reading = faceLandmarks[0]
      ? {
          eyelidGap: (eyeAspectRatio(LEFT_EYE) + eyeAspectRatio(RIGHT_EYE)) / 2,
          smile: (scoreOf('mouthSmileLeft') + scoreOf('mouthSmileRight')) / 2,
        }
      : null

    const openness = reading && calibration ? opennessOf(reading, calibration) : 1
    const isPaused = !!reading && !!calibration && isSmiling(reading, calibration)
    const frame = { at, reading, isPaused, openness, scale: zoom(at, openness) }

    history = [...history.filter((past) => at - past.at < GRAPH_MS), frame]
    onFrame?.(frame)
    if (blendshapes.length) blendshapeNames = blendshapes.map(({ categoryName }) => categoryName)
    recording?.rows.push([
      Math.round(at),
      $('message').textContent,
      reading && round(reading.eyelidGap),
      ...blendshapes.map(({ score }) => round(score)),
    ])
    product.style.transform = `scale(${frame.scale})`
    drawState(frame)
    drawGraph(at)

    function eyeAspectRatio(eye: number[]) {
      const [outer, topA, topB, inner, bottomB, bottomA] = eye.map((index) => faceLandmarks[0][index])
      return (distance(topA, bottomA) + distance(topB, bottomB)) / (2 * distance(outer, inner))
    }
  })
}

function distance(a: NormalizedLandmark, b: NormalizedLandmark) {
  return Math.hypot((a.x - b.x) * video.videoWidth, (a.y - b.y) * video.videoHeight)
}

function round(value: number) {
  return Math.round(value * 1000) / 1000
}

function say(message: string, offsetVh = 0) {
  const element = $<HTMLElement>('message')
  element.textContent = message
  element.style.transform = `translateY(${offsetVh}vh)`
}

function drawState({ reading, isPaused, openness, scale }: Frame) {
  const row = (name: string, color: string, cells: (number | undefined)[]) =>
    `<tr><th><i style="background:${color}"></i>${name}</th>${cells
      .map((cell) => `<td>${cell?.toFixed(2) ?? '–'}</td>`)
      .join('')}</tr>`
  $('state').innerHTML =
    row('eyelid gap', COLORS.eyelids, [reading?.eyelidGap, calibration?.calmGap, openness, scale]) +
    row('smile', COLORS.smile, [reading?.smile, calibration?.smileLimit, undefined, undefined])
  const framesPerSecond = (history.length / Math.max(1, history.at(-1)!.at - history[0].at)) * 1000
  $('status').textContent = [
    reading ? 'Face found' : 'NO FACE',
    ...(isPaused ? ['PAUSED: smile'] : []),
    `${Math.round(framesPerSecond)} fps. Graph: last 10 s, 1 = calm eyes, zoom starts at the upper dashed line and is full at the lower one`,
  ].join(', ')
}

function drawGraph(now: number) {
  const { width, height } = graph.canvas
  const yOf = (value: number) => height * (1 - value / 1.5)
  graph.clearRect(0, 0, width, height)

  graph.lineWidth = 2
  level('#ddd', 0)
  level('#ddd', 1)
  graph.setLineDash([8, 8])
  level('#666', ZOOM_STARTS_AT_OPENNESS)
  level('#666', FULL_ZOOM_AT_OPENNESS)
  graph.setLineDash([])

  graph.lineWidth = 4
  plot(COLORS.smile, (frame) => frame.reading?.smile ?? 0)
  plot(COLORS.eyelids, (frame) => frame.openness)

  function level(color: string, value: number) {
    graph.strokeStyle = color
    line([[0, yOf(value)], [width, yOf(value)]])
  }

  function plot(color: string, valueOf: (frame: Frame) => number) {
    graph.strokeStyle = color
    line(history.map((frame) => [width * (1 - (now - frame.at) / GRAPH_MS), yOf(valueOf(frame))]))
  }

  function line(points: number[][]) {
    graph.beginPath()
    for (const [x, y] of points) graph.lineTo(x, y)
    graph.stroke()
  }
}

function report({ person, calibration, falseZooms, pausedShare, squints, zoomsBetweenPrompts }: Trial) {
  const isPass =
    falseZooms?.length === 0 &&
    squints?.every((squint) => typeof squint === 'object' && squint.sinceSignal <= MAX_LAG_MS)
  const verdict = falseZooms && squints ? (isPass ? 'PASS' : 'FAIL') : 'incomplete'
  const zoomedAt = falseZooms?.map(({ second, smile }) => `${second.toFixed(0)}s/smile ${smile.toFixed(2)}`)
  const paused = pausedShare === undefined ? '–' : `${Math.round(pausedShare * 100)}%`
  const times = (key: 'sincePrompt' | 'sinceSignal') =>
    squints?.map((squint) => (typeof squint === 'object' ? Math.round(squint[key]) : squint)).join(' ') ?? '–'
  return [
    `[${VERSION}] ${person}: ${verdict}`,
    `  calm gap ${calibration.calmGap.toFixed(2)}, smile limit ${calibration.smileLimit.toFixed(2)}`,
    `  false zooms ${zoomedAt?.length ?? '–'} ${zoomedAt?.join(', ') ?? ''}`,
    `  calm test paused ${paused}`,
    `  signal→zoom ms: ${times('sinceSignal')}`,
    `  prompt→zoom ms: ${times('sincePrompt')}`,
    `  zooms between prompts ${zoomsBetweenPrompts ?? '–'}`,
  ].join('\n')
}

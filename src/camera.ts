import { FaceLandmarker, type NormalizedLandmark } from '@mediapipe/tasks-vision'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import modelAssetPath from './face_landmarker.task?url'
import type { Reading } from './squint.ts'

const RIGHT_EYE = [33, 160, 158, 133, 153, 144]
const LEFT_EYE = [362, 385, 387, 263, 373, 380]

type Listeners = { onReading: (at: number, reading: Reading | null) => void; onLost: () => void }

const video = document.querySelector('video')!
let landmarkerLoad: Promise<FaceLandmarker> | null = null

export async function openCamera({ onReading, onLost }: Listeners) {
  const streaming = navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
  try {
    const [landmarker, stream] = await Promise.all([loadLandmarker(), streaming])
    video.srcObject = stream
    await video.play()
    const [track] = stream.getVideoTracks()
    track.onended = onLost
    watch(landmarker, track, onReading)
    return () => stop(stream)
  } catch (error) {
    streaming.then(stop, () => {})
    throw error
  }
}

function stop(stream: MediaStream) {
  for (const track of stream.getTracks()) track.stop()
}

function loadLandmarker() {
  landmarkerLoad ??= FaceLandmarker.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetPath },
      runningMode: 'VIDEO',
      outputFaceBlendshapes: true,
    },
  ).catch((error) => {
    landmarkerLoad = null
    throw error
  })
  return landmarkerLoad
}

function watch(landmarker: FaceLandmarker, track: MediaStreamTrack, onReading: Listeners['onReading']) {
  let seenVideoTime = -1
  requestAnimationFrame(function tick() {
    if (track.readyState === 'ended') return
    requestAnimationFrame(tick)
    if (video.currentTime === seenVideoTime) return
    seenVideoTime = video.currentTime

    const at = performance.now()
    const { faceLandmarks, faceBlendshapes } = landmarker.detectForVideo(video, at)
    const scoreOf = (name: string) =>
      faceBlendshapes[0].categories.find(({ categoryName }) => categoryName === name)!.score
    const reading = faceLandmarks[0] && {
      eyelidGap: (eyeAspectRatio(faceLandmarks[0], LEFT_EYE) + eyeAspectRatio(faceLandmarks[0], RIGHT_EYE)) / 2,
      smile: (scoreOf('mouthSmileLeft') + scoreOf('mouthSmileRight')) / 2,
    }
    onReading(at, reading ?? null)
  })
}

function eyeAspectRatio(face: NormalizedLandmark[], eye: number[]) {
  const [outer, topA, topB, inner, bottomB, bottomA] = eye.map((index) => face[index])
  return (distance(topA, bottomA) + distance(topB, bottomB)) / (2 * distance(outer, inner))
}

function distance(a: NormalizedLandmark, b: NormalizedLandmark) {
  return Math.hypot((a.x - b.x) * video.videoWidth, (a.y - b.y) * video.videoHeight)
}

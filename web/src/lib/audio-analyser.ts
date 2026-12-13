import { output } from "./ui-sounds"

type Tap = {
  ctx: AudioContext
  mono: AnalyserNode
  left: AnalyserNode
  right: AnalyserNode
  time: Float32Array<ArrayBuffer>
  freq: Uint8Array<ArrayBuffer>
  lTime: Float32Array<ArrayBuffer>
  rTime: Float32Array<ArrayBuffer>
}

export type AudioFrame = {
  active: boolean
  time: Float32Array<ArrayBuffer>
  freq: Uint8Array<ArrayBuffer>
  leftRms: number
  rightRms: number
  peakHz: number
  sampleRate: number
}

const EMPTY_TIME = new Float32Array(new ArrayBuffer(1024 * 4))
const EMPTY_FREQ = new Uint8Array(new ArrayBuffer(512))

let tap: Tap | null = null

/** Lazily taps the post-limiter master output node after the first user audio gesture. */
export function attachAnalyser(): void {
  if (tap) return
  try {
    const { ctx, node } = output()
    const mono = ctx.createAnalyser()
    mono.fftSize = 1024
    mono.smoothingTimeConstant = 0.78

    const splitter = ctx.createChannelSplitter(2)
    const left = ctx.createAnalyser()
    const right = ctx.createAnalyser()
    left.fftSize = 256
    right.fftSize = 256
    left.smoothingTimeConstant = 0.7
    right.smoothingTimeConstant = 0.7

    node.connect(mono)
    node.connect(splitter)
    splitter.connect(left, 0)
    splitter.connect(right, 1)

    tap = {
      ctx,
      mono,
      left,
      right,
      time: new Float32Array(new ArrayBuffer(mono.fftSize * 4)),
      freq: new Uint8Array(new ArrayBuffer(mono.frequencyBinCount)),
      lTime: new Float32Array(new ArrayBuffer(left.fftSize * 4)),
      rTime: new Float32Array(new ArrayBuffer(right.fftSize * 4)),
    }
  } catch {
    // AudioContext not ready yet
  }
}

function rms(buf: Float32Array): number {
  let sum = 0
  for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
  return Math.min(1, Math.sqrt(sum / buf.length) * 2.2)
}

/** Reads the latest waveform, FFT spectrum, stereo L/R RMS, and peak frequency without allocating. */
export function readAudioFrame(): AudioFrame {
  if (!tap) {
    return { active: false, time: EMPTY_TIME, freq: EMPTY_FREQ, leftRms: 0, rightRms: 0, peakHz: 0, sampleRate: 48000 }
  }
  tap.mono.getFloatTimeDomainData(tap.time)
  tap.mono.getByteFrequencyData(tap.freq)
  tap.left.getFloatTimeDomainData(tap.lTime)
  tap.right.getFloatTimeDomainData(tap.rTime)

  let peakBin = 0
  let peakVal = 0
  for (let i = 1; i < tap.freq.length; i++) {
    if (tap.freq[i] > peakVal) {
      peakVal = tap.freq[i]
      peakBin = i
    }
  }
  const nyquist = tap.ctx.sampleRate / 2
  const peakHz = peakVal > 8 ? Math.round((peakBin / tap.freq.length) * nyquist) : 0
  const leftRms = rms(tap.lTime)
  const rightRms = rms(tap.rTime)

  return {
    active: leftRms > 0.004 || rightRms > 0.004 || peakVal > 6,
    time: tap.time,
    freq: tap.freq,
    leftRms,
    rightRms,
    peakHz,
    sampleRate: tap.ctx.sampleRate,
  }
}

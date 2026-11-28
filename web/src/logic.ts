// Pure maths shared by the app and its tests (no TensorFlow here).

export interface Thresholds { unsure_below: number; confident_from: number }
export interface Head { classes: string[]; temperature: number; W: number[][]; b: number[]; thresholds?: Thresholds }
export interface Ranked { cls: string; p: number }

/** Global average pool a [h][w][k] feature map into a k-vector. */
export function pool(fmap: Float32Array, h: number, w: number, k: number): Float32Array {
  const out = new Float32Array(k)
  for (let i = 0; i < h * w; i++) for (let j = 0; j < k; j++) out[j] += fmap[i * k + j]
  for (let j = 0; j < k; j++) out[j] /= h * w
  return out
}

/** Linear head + temperature-scaled softmax, exactly as trained in Python. */
export function classify(feat: Float32Array, head: Head): Ranked[] {
  const n = head.b.length
  const logits = new Float64Array(n)
  for (let c = 0; c < n; c++) {
    let z = head.b[c]
    for (let j = 0; j < feat.length; j++) z += feat[j] * head.W[j][c]
    logits[c] = z / head.temperature
  }
  const m = Math.max(...logits)
  const e = Array.from(logits, (z) => Math.exp(z - m))
  const s = e.reduce((a, b) => a + b, 0)
  return e.map((v, c) => ({ cls: head.classes[c], p: v / s })).sort((a, b) => b.p - a.p)
}

/** Class activation map: which 32x32-pixel areas pushed the model towards class c (0..1). */
export function cam(fmap: Float32Array, h: number, w: number, k: number, head: Head, c: number): number[] {
  const out = new Array(h * w).fill(0)
  for (let i = 0; i < h * w; i++) {
    let v = 0
    for (let j = 0; j < k; j++) v += fmap[i * k + j] * head.W[j][c]
    out[i] = Math.max(0, v)
  }
  const mx = Math.max(...out)
  return mx > 0 ? out.map((v) => v / mx) : out
}

export type Verdict = 'confident' | 'likely' | 'unsure'

/** Cut-offs are tuned on held-out real field photos (see ml/train_head.py) and shipped in head.json. */
export function verdict(top: Ranked[], t: Thresholds = { unsure_below: 0.5, confident_from: 0.8 }): Verdict {
  const p = top[0]?.p ?? 0
  return p >= t.confident_from ? 'confident' : p >= t.unsure_below ? 'likely' : 'unsure'
}

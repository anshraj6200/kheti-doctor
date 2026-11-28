import * as tf from '@tensorflow/tfjs'
import { cam, classify, pool, type Head, type Ranked } from './logic'

let model: tf.GraphModel | null = null
let head: Head | null = null

export async function load(onProgress?: (f: number) => void) {
  if (model && head) return
  const base = import.meta.env.BASE_URL + 'model/'
  ;[model, head] = await Promise.all([
    tf.loadGraphModel(base + 'model.json', { onProgress }),
    fetch(base + 'head.json').then((r) => r.json() as Promise<Head>),
  ])
  tf.tidy(() => { model!.predict(tf.zeros([1, 224, 224, 3])) })   // warm up
}

/** Centre-crop to a square and resize to 224x224, like the training pipeline. */
export function toCanvas(img: HTMLImageElement | HTMLCanvasElement, size = 224): HTMLCanvasElement {
  const w = img instanceof HTMLImageElement ? img.naturalWidth : img.width
  const h = img instanceof HTMLImageElement ? img.naturalHeight : img.height
  const s = Math.min(w, h)
  const c = document.createElement('canvas')
  c.width = c.height = size
  c.getContext('2d')!.drawImage(img, (w - s) / 2, (h - s) / 2, s, s, 0, 0, size, size)
  return c
}

export interface Result { top: Ranked[]; heat: number[]; grid: number; ms: number; thresholds?: Head['thresholds'] }

export async function predict(canvas: HTMLCanvasElement): Promise<Result> {
  if (!model || !head) throw new Error('Model not loaded')
  const t0 = performance.now()
  const fmapT = tf.tidy(() => {
    const x = tf.browser.fromPixels(canvas).toFloat().div(127.5).sub(1).expandDims(0)   // MobileNetV2 scaling to [-1, 1]
    return model!.predict(x) as tf.Tensor4D
  })
  const [, h, w, k] = fmapT.shape
  const fmap = (await fmapT.data()) as Float32Array
  fmapT.dispose()
  const top = classify(pool(fmap, h, w, k), head)
  const heat = cam(fmap, h, w, k, head, head.classes.indexOf(top[0].cls))
  return { top: top.slice(0, 3), heat, grid: h, ms: performance.now() - t0, thresholds: head.thresholds }
}

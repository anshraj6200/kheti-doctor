import { describe, expect, it } from 'vitest'
import classes from '../classes.json'
import { info, HELP } from '../knowledge'
import { cam, classify, pool, verdict, type Head } from '../logic'

describe('knowledge base', () => {
  it.each(classes)('has complete English and Hindi guidance for %s', (cls) => {
    const i = info(cls)
    expect(i.crop.en).toBeTruthy(); expect(i.crop.hi).toBeTruthy()
    expect(i.name.en).toBeTruthy(); expect(i.name.hi).toBeTruthy()
    expect(i.crop.en).not.toContain('_')
    if (cls.endsWith('___healthy')) { expect(i.healthy).toBe(true); return }
    expect(i.healthy).toBeFalsy()
    for (const l of ['en', 'hi'] as const) {
      expect(i.cause![l]).toBeTruthy(); expect(i.signs![l]).toBeTruthy()
      expect(i.steps![l].length).toBeGreaterThanOrEqual(3)
    }
    expect(i.steps!.en.length).toBe(i.steps!.hi.length)   // translations line up
  })
  it('points to the Kisan Call Centre', () => {
    expect(HELP.en).toContain('1800-180-1551'); expect(HELP.hi).toContain('1800-180-1551')
  })
})

const head: Head = { classes: ['a', 'b', 'c'], temperature: 2, W: [[1, 0, 0], [0, 1, 0]], b: [0, 0, 0] }

describe('inference maths', () => {
  it('global-average-pools a feature map', () => {
    // 2x1 map, 2 channels: [[1, 2], [3, 4]] -> [2, 3]
    expect(Array.from(pool(new Float32Array([1, 2, 3, 4]), 2, 1, 2))).toEqual([2, 3])
  })
  it('gives a sorted, temperature-scaled probability distribution', () => {
    const r = classify(new Float32Array([4, 0]), head)
    expect(r[0].cls).toBe('a')
    expect(r.reduce((s, x) => s + x.p, 0)).toBeCloseTo(1)
    expect(r[0].p).toBeCloseTo(Math.exp(2) / (Math.exp(2) + 2))   // logits / T = [2, 0, 0]
  })
  it('builds a normalised class activation map', () => {
    // 2 locations; class a looks at channel 0, which fires only at location 1
    const m = cam(new Float32Array([0, 5, 3, 0]), 2, 1, 2, head, 0)
    expect(m).toEqual([0, 1])
  })
  it('only claims a diagnosis when confident enough', () => {
    expect(verdict([{ cls: 'a', p: 0.9 }])).toBe('confident')
    expect(verdict([{ cls: 'a', p: 0.6 }])).toBe('likely')
    expect(verdict([{ cls: 'a', p: 0.3 }])).toBe('unsure')
    expect(verdict([{ cls: 'a', p: 0.3 }], { unsure_below: 0.25, confident_from: 0.7 })).toBe('likely')
  })
})

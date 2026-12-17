import { describe, expect, it } from "vitest"

import {
  allocateCells,
  binHistogram,
  summarizeDistribution,
  violinDensity,
} from "../../registry/default/ui/charts/statistics"
import { usStates } from "../../registry/default/ui/charts/us-states"

describe("binHistogram", () => {
  it("keeps gaps, uses the right bin at an interior boundary and includes the upper endpoint", () => {
    expect(binHistogram([0, 1, 2, 4], { binCount: 4 })).toEqual([
      { start: 0, end: 1, count: 1 },
      { start: 1, end: 2, count: 1 },
      { start: 2, end: 3, count: 1 },
      { start: 3, end: 4, count: 1 },
    ])
    expect(binHistogram([0, 1, 3, 4], { binWidth: 1 }).map((bin) => bin.count)).toEqual([1, 1, 0, 2])
  })

  it("aligns fixed widths through zero and takes precedence over the bin count", () => {
    expect(binHistogram([-0.3, -0.2, 0, 0.1, 0.2, 0.3], { binWidth: 0.1, binCount: 2 })).toEqual([
      { start: -0.3, end: -0.2, count: 1 },
      { start: -0.2, end: -0.1, count: 1 },
      { start: -0.1, end: 0, count: 0 },
      { start: 0, end: 0.1, count: 1 },
      { start: 0.1, end: 0.2, count: 1 },
      { start: 0.2, end: 0.3, count: 2 },
    ])
  })

  it("does not round a real observation up to a neighboring interval", () => {
    expect(binHistogram([0, 1 - 1e-11, 2], { binWidth: 1 }).map((bin) => bin.count)).toEqual([2, 1])
  })

  it("retains fractional boundaries for values with a large common offset", () => {
    const base = 1e12
    const bins = binHistogram([base, base + 0.01, base + 0.02, base + 0.03], { binWidth: 0.01 })
    expect(bins.map((bin) => bin.start)).toEqual([base, base + 0.01, base + 0.02])
    expect(bins.map((bin) => bin.count)).toEqual([1, 1, 2])
  })

  it("ignores non-finite entries and keeps a constant sample in one visible interval", () => {
    expect(binHistogram([NaN, Infinity])).toEqual([])
    expect(binHistogram([7, NaN, 7, -Infinity])).toEqual([{ start: 6.5, end: 7.5, count: 2 }])
    expect(binHistogram([9, 9], { binWidth: 5 })).toEqual([{ start: 5, end: 10, count: 2 }])
  })

  it("caps the number of bins and preserves all observations", () => {
    const sample = Array.from({ length: 5000 }, (_, i) => i / 10)
    for (const settings of [{ binWidth: 1e-6 }, { binCount: 1e9 }, {}]) {
      const bins = binHistogram(sample, settings)
      expect(bins.length).toBeLessThanOrEqual(1000)
      expect(bins.reduce((total, bin) => total + bin.count, 0)).toBe(sample.length)
      expect(bins.every((bin, i) => bin.start < bin.end && (!i || bin.start === bins[i - 1].end))).toBe(
        true,
      )
    }
  })
})

describe("summarizeDistribution", () => {
  it("interpolates quartiles without sorting or editing the source data", () => {
    const data = Object.freeze([8, 2, NaN, 6, 4, Infinity])
    expect(summarizeDistribution(data)).toEqual({
      count: 4,
      min: 2,
      lowerWhisker: 2,
      q1: 3.5,
      median: 5,
      q3: 6.5,
      upperWhisker: 8,
      max: 8,
      outliers: [],
    })
  })

  it("puts the whiskers on actual observations inside the fences", () => {
    expect(summarizeDistribution([-50, 1, 2, 3, 4, 5, 6, 7, 60])).toMatchObject({
      q1: 2,
      q3: 6,
      lowerWhisker: 1,
      upperWhisker: 7,
      outliers: [-50, 60],
    })
  })

  it("supports empty, single-value, and constant samples", () => {
    expect(summarizeDistribution([NaN, Infinity])).toBeNull()
    expect(summarizeDistribution([3])).toMatchObject({ median: 3, q1: 3, q3: 3, outliers: [] })
    expect(summarizeDistribution([4, 4, 4, 4, 7])?.outliers).toEqual([7])
  })
})

describe("violinDensity", () => {
  it("stays within the observed range and normalizes each side to peak width", () => {
    const sample = [-3, -2, -2, 0, 2, 2, 3]
    const outline = violinDensity(sample, summarizeDistribution(sample)!)
    expect(outline[0].y).toBe(-3)
    expect(outline.at(-1)?.y).toBe(3)
    expect(Math.max(...outline.map((p) => p.width))).toBeCloseTo(1)
    for (const [i, point] of outline.entries()) {
      expect(point.width).toBeGreaterThanOrEqual(0)
      expect(point.width).toBeCloseTo(outline[outline.length - i - 1].width)
    }
  })

  it("keeps a constant sample as a line and respects the smoothing bandwidth", () => {
    expect(violinDensity([6, 6], summarizeDistribution([6, 6])!)).toEqual([])
    const data = [0, 0.1, 9.9, 10]
    const summary = summarizeDistribution(data)!
    const atMiddle = (width: number) => violinDensity(data, summary, width).find((p) => p.y === 5)?.width
    expect(atMiddle(0.5)).toBeLessThan(atMiddle(5)!)
  })
})

describe("allocateCells", () => {
  it("allocates exactly the requested grid and resolves equal remainders in input order", () => {
    expect(allocateCells([1, 1, 1], 100)).toEqual([34, 33, 33])
    expect(allocateCells([1, 2, 3], 6)).toEqual([1, 2, 3])
    expect(allocateCells([7, 9, 1], 10)).toEqual([4, 5, 1])
    expect(allocateCells([2, 1, 2], 1)).toEqual([1, 0, 0])
  })

  it("assigns no cells to invalid values, including an entirely empty total", () => {
    expect(allocateCells([0, -4, NaN], 100)).toEqual([0, 0, 0])
    expect(allocateCells([NaN, 2, Infinity, 3], 15)).toEqual([0, 6, 0, 9])
  })
})

describe("built-in choropleth", () => {
  it("has a unique name, code and closed polygon rings for every state and DC", () => {
    const { features } = usStates
    expect(new Set(features.map((f) => f.properties.name)).size).toBe(51)
    expect(new Set(features.map((f) => f.properties.code)).size).toBe(51)
    expect(features.find((f) => f.properties.code === "DC")?.properties.name).toBe(
      "District of Columbia",
    )
    for (const feature of features) {
      expect(feature.geometry.coordinates.length).toBeGreaterThan(0)
      for (const polygon of feature.geometry.coordinates) {
        for (const ring of polygon) {
          expect(ring.length).toBeGreaterThanOrEqual(4)
          expect(ring[0]).toEqual(ring.at(-1))
        }
      }
    }
  })
})

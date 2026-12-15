import { describe, expect, it } from "vitest"

import { buildDataGridCsv, getDataGridPageItems, moveDataGridColumn } from "../../registry/default/product/data-grid/data-grid-utils"

describe("buildDataGridCsv", () => {
  it.each([
    "=1+1",
    "+SUM(A1:A2)",
    "-2+3",
    "@SUM(1,2)",
    "\t=1+1",
    "\r=1+1",
    "\n=1+1",
    "\0=1+1",
    "\uFEFF=1+1",
    "\uFF0B1+1",
    "\uFF0D1+1",
    "\uFF1D1+1",
    "\uFF20SUM(1,2)",
  ])("treats formula-prefixed string data as text: %j", (value) => {
    const csv = buildDataGridCsv(["Value"], [[value]])

    expect(csv.split("\n").slice(1).join("\n")).toBe(
      `"'${value.replaceAll('"', '""')}"`,
    )
  })

  it("preserves numbers and escapes CSV syntax", () => {
    expect(
      buildDataGridCsv(
        ["Amount", "Description"],
        [[-42, 'Line one, with a "quote"']],
      ),
    ).toBe('"Amount","Description"\n"-42","Line one, with a ""quote"""')
  })
})

describe("getDataGridPageItems", () => {
  it("uses one gap per hidden range, even on large servers", () => {
    expect(getDataGridPageItems(499_999, 1_000_000)).toEqual([
      { type: "page", page: 0 },
      { type: "ellipsis" },
      { type: "page", page: 499_998 },
      { type: "page", page: 499_999 },
      { type: "page", page: 500_000 },
      { type: "ellipsis" },
      { type: "page", page: 999_999 },
    ])
  })

  it("never repeats boundary links or includes out-of-range pages", () => {
    expect(getDataGridPageItems(0, 0)).toEqual([])
    expect(getDataGridPageItems(0, 1)).toEqual([{ type: "page", page: 0 }])
    expect(getDataGridPageItems(1, 2)).toEqual([
      { type: "page", page: 0 },
      { type: "page", page: 1 },
    ])
  })
})

describe("moveDataGridColumn", () => {
  it("moves to the target slot in either direction without mutating the input", () => {
    const original = ["a", "b", "c"]
    expect(moveDataGridColumn(original, "a", "b")).toEqual(["b", "a", "c"])
    expect(moveDataGridColumn(original, "c", "a")).toEqual(["c", "a", "b"])
    expect(original).toEqual(["a", "b", "c"])
  })

  it("leaves pinned, fixed and hidden columns in place", () => {
    const order = ["pinned", "a", "hidden", "b", "actions"]
    const movable = ["a", "b"]
    expect(moveDataGridColumn(order, "a", "b", movable)).toEqual(["pinned", "b", "hidden", "a", "actions"])
    expect(moveDataGridColumn(order, "a", "hidden", movable)).toBe(order)
    expect(moveDataGridColumn(order, "other", "a", movable)).toBe(order)
  })
})

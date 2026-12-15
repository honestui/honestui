import type { Locator, Page } from "@playwright/test"

/** Keep the real Chromium clipboard checks. WebKit has no clipboard-write permission in Playwright. */
export async function prepareClipboard(page: Page, browserName: string) {
  if (browserName === "chromium") {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    return
  }

  await page.addInitScript(() => {
    let text = ""
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (value: string) => { text = value },
        readText: async () => text,
      },
    })
  })
}

/** Synthetic paste has no default insertion, so insert only when the handler lets it through. */
export async function pasteText(field: Locator, browserName: string, text: string) {
  if (browserName === "chromium") {
    await field.page().evaluate((value) => navigator.clipboard.writeText(value), text)
    await field.press("ControlOrMeta+v")
    return
  }

  const insert = await field.evaluate((element, value) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData("text/plain", value)
    return element.dispatchEvent(new ClipboardEvent("paste", {
      clipboardData, bubbles: true, cancelable: true,
    }))
  }, text)
  if (insert) await field.page().keyboard.insertText(text)
}

/** Chromium drives a native file drag via CDP. Other engines must accept dragover before drop. */
export async function fileDrag(zone: Locator, browserName: string, files: string[]) {
  const page = zone.page()
  const box = (await zone.boundingBox())!
  if (browserName === "chromium") {
    const session = await page.context().newCDPSession(page)
    return (type: "dragEnter" | "dragOver" | "drop") =>
      session.send("Input.dispatchDragEvent", {
        type,
        x: box.x + box.width / 2,
        y: box.y + box.height / 2,
        data: { items: [], files, dragOperationsMask: 1 },
      })
  }

  const transfer = await page.evaluateHandle((names) => {
    const data = new DataTransfer()
    for (const name of names) data.items.add(new File(["{}"], name, { type: "application/json" }))
    return data
  }, files.map(file => file.split(/[\\/]/).pop()!))
  return async (type: "dragEnter" | "dragOver" | "drop") => {
    const accepted = await zone.evaluate((element, { type, transfer }) => {
      const event = new DragEvent(type.toLowerCase(), { dataTransfer: transfer, bubbles: true, cancelable: true })
      return !element.dispatchEvent(event)
    }, { type, transfer })
    if (type === "dragOver" && !accepted) throw new Error("Dropzone refused the drag")
    if (type === "drop") await transfer.dispose()
  }
}

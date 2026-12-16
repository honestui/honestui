interface ApprovalRecord {
  title: string
  fileName: string
  due: string
  locked: boolean
  approvers: string[]
}

/** Local example only. Applications can supply their own export callback. */
export async function downloadApprovalRecord(record: ApprovalRecord) {
  const canvas = document.createElement("canvas")
  canvas.width = 612 * 3
  canvas.height = 792 * 3
  const page = canvas.getContext("2d")
  if (!page) throw new Error("Canvas unavailable")

  // Use the browser's fonts for names in any script. No fonts or data leave the device.
  page.scale(3, 3)
  page.fillStyle = "#ffffff"
  page.fillRect(0, 0, 612, 792)
  const ink = "#18243c"
  const hint = "#586477"
  const blue = "#2456d9"
  function text(label: string, x: number, y: number, font: string, color = ink, maxWidth = 508) {
    if (!page) return
    page.fillStyle = color
    page.font = font
    page.fillText(label, x, y, maxWidth)
  }
  function rule(y: number) {
    if (!page) return
    page.fillStyle = "#dce2ec"
    page.fillRect(52, y, 508, 1)
  }

  text("Recto", 52, 62, "bold 20px Arial", blue)
  text("Sample approval record", 413, 62, "13px Arial", hint)
  rule(84)
  text("VERSION 04", 52, 141, "bold 11px Arial", blue)
  text(record.title, 52, 190, "31px Georgia")
  text(
    `Approved  /  ${record.locked ? "Locked" : "Editable"}  /  Due ${record.due}`,
    52,
    221,
    "13px Arial",
    hint
  )
  rule(256)
  text("Approved wording", 52, 302, "bold 17px Arial")
  text("12.1", 52, 342, "bold 13px Arial", hint)
  text("Either party may end this agreement with 60 days’ written notice.", 95, 342, "15px Georgia", ink, 464)
  text("12.2", 52, 376, "bold 13px Arial", hint)
  text("Invoices are due within 30 days of receipt.", 95, 376, "15px Georgia", ink, 464)
  rule(422)
  text("Approved by", 52, 468, "bold 17px Arial")
  record.approvers.forEach((person, i) => {
    const y = 515 + 54 * i
    text(person, 52, y, "16px Arial", ink, 390)
    text("Approved", 498, y, "bold 13px Arial", "#09664d")
    rule(y + 20)
  })
  rule(704)
  text("Demo only. These decisions are simulated and carry no signature.", 52, 738, "12px Arial", hint)

  const image = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Image export failed"))),
      "image/jpeg",
      0.95
    )
  })
  const url = URL.createObjectURL(pageWithImage(image, canvas.width, canvas.height))
  const link = document.createElement("a")
  link.href = url
  link.download = record.fileName.replace(/(?:\.pdf)?$/i, ".pdf")
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

/** A one-page PDF containing the JPEG at print resolution. Offsets are measured in bytes. */
function pageWithImage(image: Blob, width: number, height: number) {
  const paint = "q 612 0 0 792 0 0 cm /Preview Do Q\n"
  const objects: BlobPart[][] = [
    ["<< /Type /Catalog /Pages 2 0 R >>"],
    ["<< /Type /Pages /Count 1 /Kids [3 0 R] >>"],
    [
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Preview 4 0 R >> >> /Contents 5 0 R >>",
    ],
    [
      `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.size} >>\nstream\n`,
      image,
      "\nendstream",
    ],
    [`<< /Length ${paint.length} >>\nstream\n${paint}endstream`],
  ]
  const parts = [new Blob(["%PDF-1.4\n"])]
  const offsets = ["0000000000 65535 f \n"]
  let position = parts[0].size
  objects.forEach((content, index) => {
    offsets.push(`${String(position).padStart(10, "0")} 00000 n \n`)
    const object = new Blob([`${index + 1} 0 obj\n`, ...content, "\nendobj\n"])
    parts.push(object)
    position += object.size
  })
  return new Blob(
    [
      ...parts,
      `xref\n0 ${offsets.length}\n${offsets.join("")}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${position}\n%%EOF\n`,
    ],
    { type: "application/pdf" }
  )
}

export type { ApprovalRecord }

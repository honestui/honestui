import type { ImgHTMLAttributes } from "react"

export default function Image(input: ImgHTMLAttributes<HTMLImageElement> & { unoptimized?: boolean }) {
  const props = { ...input }
  delete props.unoptimized
  return <img {...props} alt={props.alt ?? ""} />
}

import { useLayoutEffect, useRef } from "react"

const placeholderText = "hui-shader"

function isContent(node: Node) {
  if (node instanceof Element) return !node.matches("script,.hui-embed-mount,[data-fallback]")
  return node.nodeType === Node.TEXT_NODE
}

export function hasShaderContent(host: HTMLElement) {
  return [...host.childNodes].some(node =>
    (isContent(node) && (node instanceof Element || Boolean(node.textContent?.trim()))) ||
    (node.nodeType === Node.COMMENT_NODE && node.nodeValue === placeholderText))
}

export function ShaderContent({ host }: { host: HTMLElement }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const mount = ref.current
    if (!mount) return
    // Keep a placeholder for each node so disconnecting or changing the
    // shader restores the DOM and any event handlers on the original nodes.
    const content = [...host.childNodes].filter(isContent)
    const pairs = content.map(node => {
      const placeholder = host.ownerDocument.createComment(placeholderText)
      host.insertBefore(placeholder, node)
      mount.append(node)
      return { node, placeholder }
    })
    return () => {
      for (const { node, placeholder } of pairs) placeholder.replaceWith(node)
    }
  }, [host])
  return <span ref={ref} style={{ display: "contents" }} />
}

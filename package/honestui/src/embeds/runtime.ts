import { Component, createElement, type ReactNode } from "react"
import { createRoot } from "react-dom/client"

class RenderBoundary extends Component<{ children?: ReactNode; onError: (error: Error) => void }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() { return { failed: true } }

  componentDidCatch(error: Error) { this.props.onError(error) }

  render() { return this.state.failed ? null : this.props.children }
}

export function mountEmbed(element: HTMLElement) {
  const root = createRoot(element)
  let resetKey = 0
  return {
    render(content: ReactNode, onError: (error: Error) => void) {
      root.render(createElement(RenderBoundary, {
        key: resetKey,
        onError(error) {
          resetKey++
          onError(error)
        },
      }, content))
    },
    unmount() { root.unmount() },
  }
}

export { createElement }

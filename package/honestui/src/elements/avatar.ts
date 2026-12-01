import { HuiElement, define } from "./core"

/** Shows the fallback while the image is loading or when the image fails. */
export class HuiAvatar extends HuiElement {
  protected setup() {
    this.listen(this, "load", () => this.requestSync(), { capture: true })
    this.listen(this, "error", () => this.requestSync(), { capture: true })
  }

  protected sync() {
    this.classList.add("hui-avatar")
    const image = this.find<HTMLImageElement>("avatar-image")
    const fallback = this.find("avatar-fallback")
    // A lazy image that is hidden never starts loading.
    if (image?.loading === "lazy") image.loading = "eager"
    const loaded = Boolean(image?.complete && image.naturalWidth)
    if (image) image.hidden = !loaded
    if (fallback) fallback.hidden = loaded
  }
}

define("hui-avatar", HuiAvatar)

declare global {
  interface HTMLElementTagNameMap { "hui-avatar": HuiAvatar }
}

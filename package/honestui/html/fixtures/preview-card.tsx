import {
  PreviewCard,
  PreviewCardArrow,
  PreviewCardPopup,
  PreviewCardTrigger,
  PreviewCardViewport,
} from "@/registry/default/ui/preview-card"

import { fixture, Root } from "../fixture"

export default fixture({
  name: "preview-card",
  element: "hui-preview-card",
  render: () => (
    <Root name="preview-card">
      <PreviewCard open>
        <PreviewCardTrigger href="/docs/theme">Theming</PreviewCardTrigger>
        <PreviewCardPopup>
          <PreviewCardViewport>Change color, radius, and type with tokens.</PreviewCardViewport>
          <PreviewCardArrow>
            <svg width="14" height="7" viewBox="0 0 14 7" aria-hidden="true">
              <path d="M0 0h14L7 6.5z" fill="currentColor" />
            </svg>
          </PreviewCardArrow>
        </PreviewCardPopup>
      </PreviewCard>
    </Root>
  ),
})

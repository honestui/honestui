import { AspectRatio } from "@/registry/default/ui/aspect-ratio"

import { fixture } from "../fixture"

export default fixture({
  name: "aspect-ratio",
  render: () => (
    <AspectRatio ratio={16 / 9}>
      <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Mountain lake at dawn" />
    </AspectRatio>
  ),
})

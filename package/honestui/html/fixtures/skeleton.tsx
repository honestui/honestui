import { Skeleton } from "@/registry/default/ui/skeleton"

import { fixture } from "../fixture"

export default fixture({
  name: "skeleton",
  axes: {
    animation: ["shimmer", "pulse", "none"],
  },
  render: ({ animation }) => <Skeleton animation={animation as never} style={{ width: 240, height: 16 }} />,
})

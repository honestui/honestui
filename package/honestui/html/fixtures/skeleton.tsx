import { Skeleton } from "@/registry/default/ui/skeleton"

import { fixture } from "../fixture"

export default fixture({
  name: "skeleton",
  render: () => <Skeleton style={{ width: 240, height: 16 }} />,
})

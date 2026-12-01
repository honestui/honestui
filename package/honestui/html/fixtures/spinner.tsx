import { Spinner } from "@/registry/default/ui/spinner"

import { fixture } from "../fixture"

export default fixture({
  name: "spinner",
  parts: {
    "[data-slot=spinner] > svg": "spinner-icon",
    "[data-slot=spinner] > span": "spinner-label",
  },
  axes: {
    size: ["default", "sm", "lg"],
  },
  render: ({ size }) => <Spinner size={size as never} />,
})

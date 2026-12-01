import { Switch } from "@/registry/default/ui/switch"

import { fixture } from "../fixture"

export default fixture({
  name: "switch",
  element: "hui-switch",
  render: () => <Switch defaultChecked />,
})

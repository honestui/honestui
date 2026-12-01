import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

import { fixture } from "../fixture"

export default fixture({
  name: "tabs",
  element: "hui-tabs",
  axes: {
    size: ["large", "small", "medium"],
    variant: { values: ["default", "standalone", "plain"], on: "tabs-list" },
  },
  render: ({ size, variant }) => (
    <Tabs defaultValue="account" size={size as never}>
      <TabsList variant={variant as never}>
        <TabsTab value="account">Account</TabsTab>
        <TabsTab value="password">Password</TabsTab>
      </TabsList>
      <TabsPanel value="account">Change your name and email address.</TabsPanel>
      <TabsPanel value="password">Choose a new password.</TabsPanel>
    </Tabs>
  ),
})

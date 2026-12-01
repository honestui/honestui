import { Button } from "@/registry/default/ui/button"
import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"
import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

export default function TabsSettings() {
  return (
    <Tabs defaultValue="profile" className="w-full max-w-sm gap-3">
      <TabsList>
        <TabsTab value="profile">Profile</TabsTab>
        <TabsTab value="security">Security</TabsTab>
      </TabsList>
      <TabsPanel
        value="profile"
        className="grid min-h-44 content-start gap-4 rounded-md border p-4"
      >
        <Field>
          <FieldLabel>Display name</FieldLabel>
          <FieldControl defaultValue="Nora Patel" />
        </Field>
        <Button className="justify-self-start">Save profile</Button>
      </TabsPanel>
      <TabsPanel
        value="security"
        className="grid min-h-44 content-start gap-4 rounded-md border p-4"
      >
        <Label>
          <Switch defaultChecked />
          Two-factor sign-in
        </Label>
        <Label>
          <Switch />
          Alerts for new devices
        </Label>
      </TabsPanel>
    </Tabs>
  )
}

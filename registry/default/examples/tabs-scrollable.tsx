import {
  Tabs,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/registry/default/ui/tabs"

const sections = [
  "Overview",
  "Activity",
  "Deployments",
  "Analytics",
  "Integrations",
  "Permissions",
  "Billing",
  "Settings",
]

export default function TabsScrollable() {
  return (
    <div className="grid w-full max-w-sm gap-8">
      {(["default", "underline"] as const).map((variant) => (
        <Tabs key={variant} defaultValue="Permissions">
          <TabsList variant={variant} aria-label={`Project sections, ${variant}`}>
            {sections.map((section) => (
              <TabsTab key={section} value={section}>
                {section}
              </TabsTab>
            ))}
          </TabsList>
          {sections.map((section) => (
            <TabsPanel key={section} value={section} className="text-sm text-muted-foreground">
              {section} for this project.
            </TabsPanel>
          ))}
        </Tabs>
      ))}
    </div>
  )
}

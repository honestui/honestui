import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

const sections = [
  { value: "general", label: "General", text: "Name, logo, and time zone." },
  {
    value: "members",
    label: "Members and roles",
    text: "Who can see and edit this workspace.",
  },
  {
    value: "integrations",
    label: "Integrations",
    text: "Connected apps and API keys.",
  },
]

export default function TabsVertical() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-8">
      {(["default", "underline"] as const).map((variant) => (
        <Tabs
          key={variant}
          defaultValue="general"
          orientation="vertical"
          className="gap-4"
        >
          <TabsList
            variant={variant}
            aria-label={`Workspace settings, ${variant}`}
          >
            {sections.map((section) => (
              <TabsTab key={section.value} value={section.value}>
                {section.label}
              </TabsTab>
            ))}
          </TabsList>
          {sections.map((section) => (
            <TabsPanel
              key={section.value}
              value={section.value}
              className="py-1 text-sm text-muted-foreground"
            >
              {section.text}
            </TabsPanel>
          ))}
        </Tabs>
      ))}
    </div>
  )
}

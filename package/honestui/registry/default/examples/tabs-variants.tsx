import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

const variants = ["default", "standalone", "underline"] as const

const views = [
  { value: "overview", label: "Overview", text: "Summary of the project." },
  { value: "activity", label: "Activity", text: "Recent changes and comments." },
  { value: "files", label: "Files", text: "Everything shared in the project." },
]

export default function TabsVariants() {
  return (
    <div className="grid w-full max-w-md gap-8">
      {variants.map((variant) => (
        <Tabs key={variant} defaultValue="overview" className="gap-2">
          <TabsList variant={variant} aria-label={`Project, ${variant}`}>
            {views.map((view) => (
              <TabsTab key={view.value} value={view.value}>
                {view.label}
              </TabsTab>
            ))}
          </TabsList>
          {views.map((view) => (
            <TabsPanel
              key={view.value}
              value={view.value}
              className="text-center text-sm text-muted-foreground"
            >
              {view.text}
            </TabsPanel>
          ))}
        </Tabs>
      ))}
    </div>
  )
}

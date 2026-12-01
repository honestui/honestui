import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

const sizes = ["small", "medium", "large"] as const

const ranges = [
  { value: "day", label: "Day", text: "1,204 visits today" },
  { value: "week", label: "Week", text: "8,930 visits this week" },
  { value: "month", label: "Month", text: "36,512 visits this month" },
]

export default function TabsSizes() {
  return (
    <div className="grid w-full max-w-xs gap-6">
      {sizes.map((size) => (
        <Tabs key={size} size={size} defaultValue="week" className="gap-2">
          <TabsList aria-label={`Date range, ${size}`}>
            {ranges.map((range) => (
              <TabsTab key={range.value} value={range.value}>
                {range.label}
              </TabsTab>
            ))}
          </TabsList>
          {ranges.map((range) => (
            <TabsPanel
              key={range.value}
              value={range.value}
              className="text-center text-sm text-muted-foreground"
            >
              {range.text}
            </TabsPanel>
          ))}
        </Tabs>
      ))}
    </div>
  )
}

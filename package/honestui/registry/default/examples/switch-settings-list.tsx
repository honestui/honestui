import { Switch } from "@/registry/default/ui/switch"

const settings = [
  {
    title: "Mentions",
    description: "Someone mentions you in a comment.",
    enabled: true,
  },
  {
    title: "Assigned tasks",
    description: "A task is assigned to you.",
    enabled: true,
  },
  {
    title: "Weekly summary",
    description: "What changed in your projects, every Monday.",
    enabled: false,
  },
]

export default function SwitchSettingsList() {
  return (
    <div className="w-full max-w-md divide-y rounded-md border">
      {settings.map((setting) => (
        <label
          key={setting.title}
          className="flex cursor-pointer items-center justify-between gap-6 p-4"
        >
          <span className="grid gap-0.5 text-sm">
            <span className="font-medium">{setting.title}</span>
            <span className="text-muted-foreground">
              {setting.description}
            </span>
          </span>
          <Switch defaultChecked={setting.enabled} />
        </label>
      ))}
    </div>
  )
}

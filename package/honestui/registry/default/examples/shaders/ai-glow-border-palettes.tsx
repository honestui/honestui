import { AiGlowBorder } from "honestui/shaders";

const tasks = [
  { title: "Drafting the weekly summary", palette: "mono" as const, label: "Mono" },
  { title: "Checking the figures", palette: ["#f59e0b", "#ef4444", "#f97316"], label: "Your colors" },
];

export default function AiGlowBorderPalettes() {
  return (
    <div className="grid w-full max-w-md gap-10 px-6 py-8">
      {tasks.map((task) => (
        <AiGlowBorder key={task.title} state="streaming" palette={task.palette}>
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-background px-4 py-3">
            <p className="text-sm font-medium text-foreground">{task.title}</p>
            <p className="text-[13px] text-muted-foreground">{task.label}</p>
          </div>
        </AiGlowBorder>
      ))}
    </div>
  );
}

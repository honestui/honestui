import { BorderBeam } from "@/registry/default/animated/border-beam";

function Card({ title, detail, children }: { title: string; detail: string; children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--hui-shadow-soft)] p-5">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{detail}</p>
      {children}
    </div>
  );
}

export default function BorderBeamStyles() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
      <Card title="Brand color" detail="A blue beam that fades to violet.">
        <BorderBeam colorFrom="#3b82f6" colorTo="#8b5cf6" duration={6} />
      </Card>
      <Card title="Thicker and longer" detail="A 2 px border and a 160 px beam.">
        <BorderBeam colorFrom="#f97316" colorTo="#facc15" borderWidth={2} size={160} duration={7} />
      </Card>
      <Card title="Two beams" detail="The second starts half a lap later.">
        <BorderBeam colorFrom="#10b981" colorTo="#06b6d4" duration={8} />
        <BorderBeam colorFrom="#10b981" colorTo="#06b6d4" duration={8} delay={-4} />
      </Card>
    </div>
  );
}

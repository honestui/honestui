import { SignalGrid } from "honestui/shaders";

const services = [
  { name: "API", latency: "42 ms" },
  { name: "Webhooks", latency: "118 ms" },
  { name: "Dashboard", latency: "64 ms" },
];

export default function SignalGridStatus() {
  return (
    <section className="w-full max-w-sm overflow-hidden rounded-xl border border-border bg-background">
      <div className="relative h-36 border-b border-border text-foreground">
        <SignalGrid
          className="absolute inset-0"
          cellSize={24}
          density={0.6}
          fade="bottom"
          interactive={false}
          signalColor="#16a34a"
          signalLength={90}
        />
        <div className="relative p-5">
          <p className="text-sm text-muted-foreground">Uptime, last 90 days</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-foreground tabular-nums">99.98%</p>
        </div>
      </div>
      <ul className="divide-y divide-border text-sm">
        {services.map((service) => (
          <li className="flex items-center justify-between px-5 py-3" key={service.name}>
            <span className="text-foreground">{service.name}</span>
            <span className="text-muted-foreground tabular-nums">{service.latency}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

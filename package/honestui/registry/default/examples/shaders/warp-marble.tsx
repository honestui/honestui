import { Warp } from "honestui/shaders";

export default function WarpMarble() {
  return (
    <div className="w-full max-w-sm overflow-hidden rounded-xl border border-border bg-background">
      <div className="h-52 bg-[#e8e4de]">
        <Warp
          className="size-full"
          colors={["#8d8a86", "#d9d4cc", "#efebe5", "#faf8f5"]}
          contrast={1.4}
          pattern="marble"
          scale={0.8}
          speed={0.1}
        />
      </div>
      <div className="p-5">
        <p className="text-base font-medium text-foreground">Carrara white</p>
        <p className="mt-1 text-sm leading-5 text-muted-foreground">Honed finish, 20 mm, from $140 per square meter.</p>
      </div>
    </div>
  );
}

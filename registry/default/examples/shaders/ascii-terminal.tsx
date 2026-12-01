import { Ascii } from "honestui/shaders";

export default function AsciiTerminal() {
  return (
    <section className="relative w-full overflow-hidden rounded-xl bg-[#06120b]">
      <div className="absolute inset-0">
        <Ascii
          className="size-full"
          cellSize={14}
          color="#2f7d55"
          backgroundColor="#06120b"
          speed={0.4}
        />
      </div>
      <div className="relative px-6 py-14">
        <div className="mx-auto max-w-sm rounded-lg border border-[#1f5a3c] bg-[#06120b] p-5 font-mono text-[#b6f0cc]">
          <h3 className="text-base font-semibold">Changelog from the terminal</h3>
          <p className="mt-2 text-[13px] leading-5 text-[#8fcfa9]">
            Write release notes where you write code, then publish them with one command.
          </p>
          <p className="mt-4 text-[13px]">$ notes publish --version 2.4</p>
        </div>
      </div>
    </section>
  );
}

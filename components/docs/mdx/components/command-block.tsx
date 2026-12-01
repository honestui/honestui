"use client";

import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { BunIcon, NpmIcon, PnpmIcon, YarnIcon } from "@/assets/icons";
import { useConfig } from "@/hooks/use-config";
import CopyButton from "./copy-button";
import { cn } from "@/lib/utils";

type PackageManager = "npm" | "yarn" | "bun" | "pnpm";

interface CommandBlockProps {
  commands: string[];
}

const packageCommands: Record<PackageManager, string> = {
  npm: "npm install",
  yarn: "yarn add",
  bun: "bun add",
  pnpm: "pnpm add",
};

function CommandBlock({ commands }: CommandBlockProps) {
  const { packageManager, setConfig } = useConfig();

  return (
    <Tabs
      defaultValue="npm"
      value={packageManager}
      onValueChange={(value) => {
        const nextPackageManager = value as PackageManager;
        setConfig({
          componentInstaller: nextPackageManager,
          packageManager: nextPackageManager,
        });
      }}
    >
      <div className="group mt-2 flex flex-col rounded-[8px] bg-[var(--hui-color-background-neutral-primary)] p-1">
        <div className="flex flex-row items-center justify-between pr-1 pl-2">
          <TabsList
            aria-label="Install command"
            variant="underline"
            className="no-scrollbar min-w-0 justify-start! gap-3! overflow-x-auto"
            indicatorClassName={cn(
              packageManager === "npm" && "bg-[#C3292F]!",
              packageManager === "yarn" && "bg-[#3592BD]!",
              packageManager === "bun" && "bg-primary!",
              packageManager === "pnpm" && "bg-[#FAAF18]!",
            )}
          >
            <TabsTab
              className="h-5! gap-1 px-1.5 sm:gap-2 hover:bg-transparent! data-active:text-[#C3292F] dark:data-active:text-[#FF6B6B]"
              value="npm"
            >
              <NpmIcon className="hidden size-3 sm:block" />
              npm
            </TabsTab>
            <TabsTab
              className="h-5! gap-1 px-1.5 sm:gap-2 hover:bg-transparent! data-active:text-[#1F6F94] dark:data-active:text-[#3592BD]"
              value="yarn"
            >
              <YarnIcon className="hidden size-3 sm:block" />
              yarn
            </TabsTab>
            <TabsTab
              className="data-active:text-primary h-5! gap-1 px-1.5 sm:gap-2 hover:bg-transparent!"
              value="bun"
            >
              <BunIcon className="hidden size-3 sm:block" />
              bun
            </TabsTab>
            <TabsTab
              className="h-5! gap-1 px-1.5 sm:gap-2 hover:bg-transparent! data-active:text-[#8A5D00] dark:data-active:text-[#FAAF18]"
              value="pnpm"
            >
              <PnpmIcon className="hidden size-3 sm:block" />
              pnpm
            </TabsTab>
          </TabsList>
          <CopyButton className="-mt-1" code={packageCommands[packageManager] + " " + commands.join(" ")} />
        </div>
        <div className="no-scrollbar bg-background text-muted-foreground overflow-x-auto rounded-[5px] border-[0.5px] border-[var(--hui-color-border-base-primary)] p-3 text-[13px]">
          {Object.keys(packageCommands).map((manager) => (
            <TabsPanel className="font-mono whitespace-nowrap" key={manager} value={manager}>
              {packageCommands[packageManager]} {commands.join(" ")}
            </TabsPanel>
          ))}
        </div>
      </div>
    </Tabs>
  );
}

export { CommandBlock };

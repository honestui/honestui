"use client";

import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { BunIcon, NpmIcon, PnpmIcon, YarnIcon } from "@/assets/icons";
import { useConfig } from "@/hooks/use-config";
import CopyButton from "./copy-button";
import styles from "@/components/docs/mdx/docs-page.module.css";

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
      <div className={styles.install}>
        <TabsList
          aria-label="Install command"
          variant="underline"
          className={styles.managers}
        >
          <TabsTab value="npm">
            <NpmIcon className="hidden size-3 sm:block" />
            npm
          </TabsTab>
          <TabsTab value="yarn">
            <YarnIcon className="hidden size-3 sm:block" />
            yarn
          </TabsTab>
          <TabsTab value="bun">
            <BunIcon className="hidden size-3 sm:block" />
            bun
          </TabsTab>
          <TabsTab value="pnpm">
            <PnpmIcon className="hidden size-3 sm:block" />
            pnpm
          </TabsTab>
        </TabsList>
        <div className={styles.installLine}>
          {Object.keys(packageCommands).map((manager) => (
            <TabsPanel key={manager} value={manager}>
              {packageCommands[packageManager]} {commands.join(" ")}
            </TabsPanel>
          ))}
        </div>
        <span className={styles.copy}>
          <CopyButton
            className="hover:bg-[#e8eeff]! dark:hover:bg-[#e8eeff]!"
            code={packageCommands[packageManager] + " " + commands.join(" ")}
          />
        </span>
      </div>
    </Tabs>
  );
}

export { CommandBlock };

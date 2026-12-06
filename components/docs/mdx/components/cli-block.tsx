"use client";

import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { BunIcon, NpmIcon, PnpmIcon, YarnIcon } from "@/assets/icons";
import { ShadcnIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  getComponentInstallCommand,
  installMethods,
  type InstallMethod,
} from "@/lib/install-commands";
import { useConfig } from "@/hooks/use-config";
import CopyButton from "./copy-button";
import styles from "@/components/docs/mdx/docs-page.module.css";

interface CliBlockProps {
  commands: string[];
}

function CliBlock({ commands }: CliBlockProps) {
  const { componentInstaller, setConfig } = useConfig();
  const installCommand = getComponentInstallCommand(componentInstaller, commands);

  return (
    <Tabs
      defaultValue="npm"
      value={componentInstaller}
      onValueChange={(value) => {
        const nextInstaller = value as InstallMethod;
        setConfig({
          componentInstaller: nextInstaller,
          ...(nextInstaller !== "shadcn" && { packageManager: nextInstaller }),
        });
      }}
    >
      <div className={styles.install} data-install-command>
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
          <TabsTab value="shadcn">
            <HugeiconsIcon
              aria-hidden="true"
              className="hidden size-3 sm:block"
              icon={ShadcnIcon}
              strokeWidth={2}
            />
            shadcn
          </TabsTab>
        </TabsList>
        <div className={styles.installLine}>
          {installMethods.map((manager) => (
            <TabsPanel key={manager} value={manager}>
              {getComponentInstallCommand(manager, commands)}
            </TabsPanel>
          ))}
        </div>
        <span className={styles.copy}>
          <CopyButton
            className="hover:bg-[#e8eeff]! dark:hover:bg-[#e8eeff]!"
            code={installCommand}
          />
        </span>
      </div>
    </Tabs>
  );
}

export { CliBlock };

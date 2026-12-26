"use client";

import Image from "next/image";
import { ChevronDown } from "honestui/icons";
import { Django, HTML5, ReactLib, Svelte, Vue, Webflow, WordPress } from "honestui/logos";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useConfig } from "@/hooks/use-config";
import { docsFrameworks, getDocsFramework, type DocsFramework } from "@/lib/docs-frameworks";
import { cn } from "@/lib/utils";
import styles from "./docs-shell.module.css";

const logos = {
  react: ReactLib,
  html: HTML5,
  vue: Vue,
  svelte: Svelte,
  django: Django,
  wordpress: WordPress,
  webflow: Webflow,
};

export function FrameworkLogo({ framework }: { framework: DocsFramework }) {
  const Logo = framework === "angular" || framework === "rails" ? undefined : logos[framework];
  return (
    <span aria-hidden="true" className={styles.frameworkLogo} data-slot="framework-logo">
      {Logo ? <Logo size={16} /> : (
        // Angular mark: https://angular.dev/press-kit (CC BY 4.0).
        // Rails mark: https://rubyonrails.org/trademarks.
        <Image src={`/vendor/frameworks/${framework}.png`} alt="" width={16} height={16} unoptimized />
      )}
    </span>
  );
}

export function DocsFrameworkSwitcher() {
  const framework = useConfig((state) => getDocsFramework(state.docsFramework));
  const setConfig = useConfig((state) => state.setConfig);

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`Documentation framework: ${framework.name}`}
        className={cn(styles.action, styles.frameworkTrigger)}
        data-framework={framework.id}
      >
        <FrameworkLogo framework={framework.id} />
        <span>{framework.name}</span>
        <ChevronDown aria-hidden="true" className={styles.frameworkChevron} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        className={styles.frameworkMenu}
        positionMethod="fixed"
        side="top"
        sideOffset={10}
      >
        <DropdownMenuRadioGroup
          value={framework.id}
          onValueChange={(value) => setConfig({ docsFramework: getDocsFramework(value).id })}
        >
          {docsFrameworks.map((item) => (
            <DropdownMenuRadioItem closeOnClick key={item.id} value={item.id}>
              <FrameworkLogo framework={item.id} />
              {item.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

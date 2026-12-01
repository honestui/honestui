"use client";

import { useClipboard } from "@mantine/hooks";
import type { ReactNode } from "react";

import styles from "@/components/docs/theme/theme.module.css";
import { cn } from "@/lib/utils";

/** A specimen you press to copy its variable. */
export function CopyToken({ name, className, children }: { name: string; className?: string; children: ReactNode }) {
  const { copied, copy } = useClipboard({ timeout: 1200 });
  return (
    <button
      aria-label={`Copy ${name}`}
      className={cn(styles.copyToken, className)}
      data-copied={copied || undefined}
      onClick={() => copy(`var(${name})`)}
      title={name}
      type="button"
    >
      {children}
      <span aria-hidden="true" className={styles.copied}>
        Copied
      </span>
      <span className="sr-only" role="status">
        {copied ? `Copied var(${name})` : ""}
      </span>
    </button>
  );
}

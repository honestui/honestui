"use client";

import { FrameworkPart } from "@/components/docs/layout/framework-docs";
import styles from "@/components/docs/mdx/docs-page.module.css";
import * as React from "react";

import { cn } from "@/lib/utils";

function Anatomy({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <figure data-slot="component-anatomy" className={cn(styles.anatomy, className)}>
      <figcaption>{title}</figcaption>
      <ul>{children}</ul>
    </figure>
  );
}

function AnatomyItem({
  name,
  html,
  description,
  children,
  className,
}: {
  name: string;
  /** The tag or class in HTML, or "-" to leave the part out there. */
  html?: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <FrameworkPart name={name} html={html}>{(label) => (
      <li className={cn(styles.part, className)}>
        <div className={styles.partText}>
          <span>{label}</span>
          {description && <span>{description}</span>}
        </div>
        {children && <ul>{children}</ul>}
      </li>
    )}</FrameworkPart>
  );
}

export { Anatomy, AnatomyItem };

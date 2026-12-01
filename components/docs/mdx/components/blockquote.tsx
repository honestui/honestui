import React from "react";

import styles from "@/components/docs/mdx/docs-page.module.css";
import { cn } from "@/lib/utils";

export const Blockquote = ({ className, ...props }: React.ComponentProps<"blockquote">) => (
  <blockquote className={cn(styles.quote, className)} {...props} />
);

import React from "react";

import styles from "@/components/docs/mdx/docs-page.module.css";
import { elementsOf } from "@/components/docs/mdx/nodes";
import { cn } from "@/lib/utils";

/** A paragraph. One that is emphasis and nothing else is set as a statement. */
export const P = ({ className, children, ...props }: React.ComponentProps<"p">) => {
  const [only, ...rest] = React.Children.toArray(children);
  const statement = rest.length === 0 && elementsOf(only)[0]?.type === Strong;

  return (
    <p className={cn(styles.p, statement && styles.statement, className)} {...props}>
      {children}
    </p>
  );
};

export const Description = ({ className, ...props }: React.ComponentProps<"p">) => (
  <p className={cn("text-muted-foreground", className)} {...props} />
);

// Body copy is set in the secondary ink, so emphasis is carried by both weight
// and the step up to the primary ink.
export const Strong = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <strong className={cn(styles.strong, className)} {...props} />
);

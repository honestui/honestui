import React from "react";

import styles from "@/components/docs/mdx/docs-page.module.css";
import { cn } from "@/lib/utils";

function slugify(children: React.ReactNode) {
  return children
    ?.toString()
    .replace(/ /g, "-")
    .replace(/'/g, "")
    .replace(/\?/g, "")
    .toLowerCase();
}

// Section headings link to themselves. The anchor sits inside the heading so
// the heading stays a direct sibling of the prose around it, which the spacing
// in docs-page.module.css depends on.
function HeadingAnchor({ id, children }: { id?: string; children: React.ReactNode }) {
  if (!id) return <>{children}</>;

  return (
    <a className={styles.anchor} href={`#${id}`}>
      {children}
    </a>
  );
}

export const H1 = ({ className, ...props }: React.ComponentProps<"h1">) => (
  <h1 data-slot="docs-heading" className={cn(styles.h2, className)} {...props} />
);

export const H2 = ({ className, children, id, ...props }: React.ComponentProps<"h2">) => {
  const headingId = id ?? slugify(children);

  return (
    <h2 id={headingId} data-slot="docs-heading" className={cn(styles.h2, className)} {...props}>
      <HeadingAnchor id={headingId}>{children}</HeadingAnchor>
    </h2>
  );
};

export const H3 = ({ className, children, id, ...props }: React.ComponentProps<"h3">) => (
  <h3 id={id} data-slot="docs-heading" className={cn(styles.h3, className)} {...props}>
    <HeadingAnchor id={id}>{children}</HeadingAnchor>
  </h3>
);

export const H4 = ({ className, ...props }: React.ComponentProps<"h4">) => (
  <h4 data-slot="docs-heading" className={cn(styles.h4, className)} {...props} />
);

export const H5 = ({ className, ...props }: React.ComponentProps<"h5">) => (
  <h5 data-slot="docs-heading" className={cn(styles.h4, className)} {...props} />
);

export const H6 = ({ className, ...props }: React.ComponentProps<"h6">) => (
  <h6 data-slot="docs-heading" className={cn(styles.h4, className)} {...props} />
);

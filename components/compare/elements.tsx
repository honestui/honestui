import React from "react";

import { mdxComponents } from "@/components/docs/mdx";
import { cn } from "@/lib/utils";

// The comparisons' plain Markdown. The docs draw lists, tables, and code as what
// they say; here the article arranges them itself, so they stay as they are.

export const P = ({ className, ...props }: React.ComponentProps<"p">) => (
  <p className={cn("leading-[1.75] text-pretty not-first:mt-5", className)} {...props} />
);

// Body copy is set in the secondary ink, so emphasis is carried by both weight
// and the step up to the primary ink.
export const Strong = ({ className, ...props }: React.HTMLAttributes<HTMLElement>) => (
  <strong
    className={cn("font-semibold text-[var(--hui-color-foreground-base-primary)]", className)}
    {...props}
  />
);

const listBase =
  "my-5 ps-5 leading-[1.75] marker:text-[var(--hui-color-foreground-base-tertiary)] [&_ol]:my-2 [&_ul]:my-2";

export const Ul = ({ className, ...props }: React.ComponentProps<"ul">) => (
  <ul className={cn(listBase, "list-disc", className)} {...props} />
);

export const Ol = ({ className, ...props }: React.ComponentProps<"ol">) => (
  <ol className={cn(listBase, "list-decimal marker:tabular-nums", className)} {...props} />
);

export const Li = ({ className, ...props }: React.ComponentProps<"li">) => (
  <li className={cn("ps-1.5 text-pretty not-first:mt-2", className)} {...props} />
);

export const Blockquote = ({ className, ...props }: React.ComponentProps<"blockquote">) => (
  <blockquote
    className={cn(
      "my-6 border-s-2 border-[var(--hui-color-border-base-secondary)] ps-4 text-[var(--hui-color-foreground-base-secondary)]",
      className,
    )}
    {...props}
  />
);

// Tables are ruled, not boxed: no outer frame or header fill, just a line under
// the header and a hairline between rows. Cells align to the edges of the
// reading column so a table reads as part of the prose around it.
export const Table = ({ className, ...props }: React.ComponentProps<"table">) => (
  <div
    aria-label="Scrollable table"
    className="no-scrollbar my-7 w-full overflow-x-auto rounded-[2px] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
    role="region"
    tabIndex={0}
  >
    <table
      className={cn(
        "w-full border-collapse text-sm [&_thead_tr]:border-b [&_thead_tr]:border-[var(--hui-color-border-base-secondary)]",
        className,
      )}
      {...props}
    />
  </div>
);

export const Tr = ({ className, ...props }: React.ComponentProps<"tr">) => (
  <tr
    className={cn("m-0 border-b-[0.5px] border-[var(--hui-color-border-base-secondary)]", className)}
    {...props}
  />
);

export const Th = ({ className, ...props }: React.ComponentProps<"th">) => (
  <th
    className={cn(
      "py-2.5 pe-6 text-left text-[13px] font-medium whitespace-nowrap text-[var(--hui-color-foreground-base-secondary)] last:pe-0 [[align=center]]:text-center [[align=right]]:text-right",
      className,
    )}
    {...props}
  />
);

export const Td = ({ className, ...props }: React.ComponentProps<"td">) => (
  <td
    className={cn(
      "py-3 pe-6 text-left align-top leading-6 first:font-medium first:whitespace-nowrap first:text-[var(--hui-color-foreground-base-primary)] last:pe-0 [[align=center]]:text-center [[align=right]]:text-right",
      className,
    )}
    {...props}
  />
);

export const Pre = ({ className, children, ...props }: React.ComponentProps<"pre">) => {
  return (
    <div className="group relative mt-6 rounded-[var(--hui-radius-code-block,14px)] bg-[var(--hui-color-background-neutral-primary)] p-1">
      <pre
        className={cn(
          "no-scrollbar bg-background min-w-0 overflow-x-auto rounded-[var(--hui-radius-code-block-inner,10px)] border-[0.5px] border-[var(--hui-color-border-base-primary)] py-3.5 text-[.8125rem] outline-none has-data-highlighted-line:px-0 has-data-line-numbers:px-0 has-data-[slot=tabs]:p-0 [&>code]:px-0!",
          className,
        )}
        {...props}
      >
        {children}
      </pre>
    </div>
  );
};

export const comparisonElements = {
  ...mdxComponents,
  p: P,
  strong: Strong,
  ul: Ul,
  ol: Ol,
  li: Li,
  blockquote: Blockquote,
  pre: Pre,
};

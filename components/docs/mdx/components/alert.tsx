import * as React from "react";

import { AlertIcon, CheckboxCheckedIcon, InfoIcon, WarningIcon } from "@/assets/icons";
import styles from "@/components/docs/mdx/docs-page.module.css";
import { cn } from "@/lib/utils";

type Variant = "default" | "warning" | "info" | "error" | "success";

/** A callout: a wash of its color, with dots gathering in the corner. */
function Alert({
  className,
  variant = "default",
  children,
  title,
  ...props
}: React.ComponentProps<"div"> & { title?: string; variant?: Variant }) {
  return (
    <div data-slot="alert" role="alert" className={cn(styles.callout, className)} data-variant={variant} {...props}>
      <div className={styles.calloutTitle}>
        <span aria-hidden="true">{getAlertIcon(variant)}</span>
        <span>{title ? title : getAlertTitle(variant)}</span>
      </div>
      {children}
    </div>
  );
}

function AlertContent({ className, ...props }: React.ComponentProps<"div"> & { variant?: Variant }) {
  return (
    <div
      data-slot="alert-description"
      className={cn("flex w-full flex-col gap-2 [&_p]:mt-0 [&_ul]:my-0", className)}
      {...props}
    />
  );
}

function getAlertIcon(variant: Variant) {
  switch (variant) {
    case "default":
      return <AlertIcon />;
    case "warning":
      return <WarningIcon />;
    case "info":
      return <InfoIcon />;
    case "error":
      return <WarningIcon />;
    case "success":
      return <CheckboxCheckedIcon />;
    default:
      return <AlertIcon />;
  }
}

function getAlertTitle(variant: Variant) {
  switch (variant) {
    case "default":
      return "Note";
    case "warning":
      return "Warning";
    case "info":
      return "Note";
    case "error":
      return "Error";
    case "success":
      return "Success";
    default:
      return "Note";
  }
}

export { Alert, AlertContent };

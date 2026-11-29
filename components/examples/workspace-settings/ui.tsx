"use client";

import { useId, type ReactNode } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { MARKS, initials, type MarkId, type Member, type Option } from "./data";

/** Dialogs render outside the page, so they carry these too. */
export const TOKENS =
  "[--canvas:#f5f5f6] [--caution:#a85400] [--card:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.03),0_16px_32px_-24px_rgb(0_0_0/0.12)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--mark:#3e63dd] [--page:#ffffff] [--raised:#ffffff] [--rule-strong:rgb(0_0_0/0.22)] [--rule:rgb(0_0_0/0.08)] [--seat-held:rgb(0_0_0/0.3)] [--seat-open:rgb(0_0_0/0.09)] [--tab:#ffffff] [--wash:#f5f5f6] dark:[--canvas:#0c0c0d] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.08)] dark:[--caution:#ffb454] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--mark:#7590f2] dark:[--page:#151516] dark:[--raised:#222224] dark:[--rule-strong:rgb(255_255_255/0.28)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--seat-held:rgb(255_255_255/0.38)] dark:[--seat-open:rgb(255_255_255/0.12)] dark:[--tab:#1e1e20] dark:[--wash:#202022]";

export const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]";
/** Dialog actions fill the width on phones. */
export const ACTIONS = "max-sm:[&>*]:w-full";
export const RULE = "border-[var(--rule)]";

export function Mark({ color, className }: { color: MarkId; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-[8px] text-white motion-safe:transition-colors motion-safe:duration-200",
        color === "ink" && "dark:bg-white! dark:text-black",
        className,
      )}
      style={{ backgroundColor: MARKS[color].fill }}
    >
      <svg className="size-[62%]" fill="none" viewBox="0 0 16 16">
        <path
          d="M8 14.5V6.2m0 3.9C4.7 10 2.9 8.200 2.700 4.900 6 5 7.800 6.800 8 10.100Zm0-2.600c.1-3.500 1.900-5.400 5.300-5.600-.1 3.400-1.900 5.400-5.300 5.600Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </svg>
    </span>
  );
}

export function Person({ member, className }: { member: Member; className?: string }) {
  return (
    <Avatar aria-hidden="true" className={className} color={member.color} shape="full" size="5" variant="soft">
      <AvatarFallback>{initials(member.name)}</AvatarFallback>
    </Avatar>
  );
}

export function PageHeading({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-1 basis-40 flex-col gap-1">
        <h1
          className="text-[26px] leading-8 font-medium tracking-[-0.022em] outline-none"
          data-slot="page-heading"
          tabIndex={-1}
        >
          {title}
        </h1>
        {children && (
          <div className="text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
            {children}
          </div>
        )}
      </div>
      {action}
    </header>
  );
}

export function Group({ title, children }: { title?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={title ? id : undefined} className="flex flex-col">
      {title && (
        <h2
          className="pb-3 text-[15px] leading-6 font-medium tracking-[-0.01em]"
          data-slot="section-heading"
          id={id}
        >
          {title}
        </h2>
      )}
      <div className={cn("border-t-[0.5px] [&>*+*]:border-t-[0.5px] [&>*+*]:border-[var(--rule)]", RULE)}>
        {children}
      </div>
    </section>
  );
}

/**
 * One setting: what it is on the left, its control on the right. `changed`
 * marks a value that is not saved yet.
 */
export function Row({
  setting,
  label,
  description,
  control,
  changed = false,
  inline = false,
  labelId,
  labelFor,
  children,
}: {
  setting: string;
  label: string;
  description?: ReactNode;
  control?: ReactNode;
  changed?: boolean;
  /** Keeps a small control beside its label on narrow screens. */
  inline?: boolean;
  labelId?: string;
  labelFor?: string;
  children?: ReactNode;
}) {
  const Label = labelFor ? "label" : "span";
  return (
    <div
      className="relative py-5 before:pointer-events-none before:absolute before:-inset-x-4 before:inset-y-1 before:rounded-[14px] before:bg-[var(--wash)] before:opacity-0 before:transition-opacity before:duration-700 data-found:before:opacity-100 data-found:before:duration-150 max-sm:before:-inset-x-2"
      data-setting={setting}
    >
      <div
        className={cn(
          "relative flex items-center justify-between gap-x-8 gap-y-3",
          !inline && "flex-wrap",
        )}
      >
        <div className={cn("flex flex-1 flex-col gap-0.5", inline ? "min-w-0" : "min-w-[min(100%,15rem)]")}>
          <Label
            className="flex items-center gap-2 text-sm leading-5 font-medium tracking-[-0.006em]"
            htmlFor={labelFor}
            id={labelId}
          >
            {label}
            {changed && <Dot label="Not saved" />}
          </Label>
          {description && <p className={cn("max-w-[46ch] text-pretty", SECONDARY)}>{description}</p>}
        </div>
        {control && <div className={cn("flex min-w-0 shrink-0 items-center", !inline && "max-sm:w-full")}>{control}</div>}
      </div>
      {children && <div className="relative">{children}</div>}
    </div>
  );
}

export function Dot({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--mark)]" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function Choice({
  label,
  options,
  value,
  onChange,
  className,
  quiet = false,
  disabled,
  describe,
}: {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  quiet?: boolean;
  disabled?: boolean;
  describe?: Record<string, string>;
}) {
  return (
    <Select
      disabled={disabled}
      items={options}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
      value={value}
    >
      <SelectTrigger
        aria-label={label}
        className={className}
        size={quiet ? "small" : "medium"}
        variant={quiet ? "text" : "outline"}
      >
        <SelectValue>{options.find((option) => option.value === value)?.label}</SelectValue>
      </SelectTrigger>
      <SelectPopup align={quiet ? "end" : "start"}>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {describe ? (
              <span className="flex flex-col py-0.5">
                <span>{option.label}</span>
                <span className="text-xs leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                  {describe[option.value]}
                </span>
              </span>
            ) : (
              option.label
            )}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}

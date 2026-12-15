import { type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectPopup,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import s from "./relay.module.css";

export function Icon({ name }: { name: string }) {
  return (
    <span className={s.icon} aria-hidden="true">
      {["light", "dark"].map((theme) => (
        // The local SVGs carry the exact Figma sizes, including the sparkline viewports.
        // eslint-disable-next-line @next/next/no-img-element
        <img key={theme} alt="" src={"/relay/" + theme + "/" + name + ".svg"} />
      ))}
    </span>
  );
}
export function Choice({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select
      items={options.map((label) => ({ label, value: label }))}
      value={value}
      onValueChange={(v) => v && onChange(v)}
    >
      <SelectTrigger variant="text" aria-label={name} className={s.control}>
        {name === "Comparison" && <Icon name="ArrowLeftRight1" />}
        <SelectValue />
        <Icon name={name === "Comparison" ? "ChevronDown" : "Down"} />
      </SelectTrigger>
      <SelectPopup>
        {options.map((label) => (
          <SelectItem key={label} value={label}>
            {label}
          </SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}
export function Action({
  icon,
  name,
  onClick,
  children,
  className = "",
}: {
  icon: string;
  name: string;
  onClick: () => void;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Button
      variant="ghost"
      aria-label={name}
      className={s.action + " " + className}
      onClick={onClick}
    >
      <Icon name={icon} />
      {children}
    </Button>
  );
}
export function Heading({
  icon,
  title,
  children,
}: {
  icon: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className={s.heading}>
      <Icon name={icon} />
      <h2>{title}</h2>
      {children}
    </div>
  );
}

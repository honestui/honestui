"use client";

import * as React from "react";

import { Button } from "@/registry/default/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldHelperSlot,
  FieldLabel,
} from "@/registry/default/ui/field";
import { Form } from "@/registry/default/ui/form";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select";

const items = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" },
];

export default function SelectForm() {
  const [status, setStatus] = React.useState("");
  const [error, setError] = React.useState("");
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const framework = new FormData(e.currentTarget).get("framework");
    if (!framework) {
      setStatus("");
      setError("Select a framework.");
      triggerRef.current?.focus();
      return;
    }
    setError("");
    setStatus(`Submitted framework: ${framework}.`);
  };

  return (
    <Form noValidate onSubmit={onSubmit} className="grid w-full max-w-64 gap-4">
      <Field invalid={Boolean(error)}>
        <FieldLabel>Framework</FieldLabel>
        <Select
          name="framework"
          items={items}
          required
          onValueChange={() => setError("")}
        >
          <SelectTrigger ref={triggerRef} className="w-full">
            <SelectValue placeholder="Select a framework" />
          </SelectTrigger>
          <SelectPopup>
            {items.map(({ label, value }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
        <FieldHelperSlot>
          <FieldDescription>
            Choose the framework used by this project.
          </FieldDescription>
          <FieldError match={Boolean(error)}>{error}</FieldError>
        </FieldHelperSlot>
      </Field>

      <Button type="submit">Save framework</Button>
      <p className="text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </Form>
  );
}

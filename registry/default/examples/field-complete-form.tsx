"use client";

import * as React from "react";

import { Button } from "@/registry/default/ui/button";
import { Checkbox } from "@/registry/default/ui/checkbox";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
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

export default function FieldCompleteFormDemo() {
  const [status, setStatus] = React.useState("");
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      role: formData.get("role"),
      newsletter: formData.get("newsletter"),
    };
    setStatus(
      `Saved ${data.fullName} (${data.email})${
        data.role ? ` as ${data.role}` : ""
      }. Product news ${data.newsletter ? "on" : "off"}.`,
    );
  };
  return (
    <Form onSubmit={onSubmit} className="grid w-full max-w-72 gap-4">
      <Field validationMode="onBlur">
        <FieldLabel>
          Full name <span aria-hidden="true">*</span>
        </FieldLabel>
        <FieldControl
          name="fullName"
          type="text"
          placeholder="Ada Lovelace"
          required
        />
        <FieldError>Enter your name.</FieldError>
      </Field>

      <Field validationMode="onBlur">
        <FieldLabel>
          Email address <span aria-hidden="true">*</span>
        </FieldLabel>
        <FieldControl
          name="email"
          type="email"
          placeholder="ada@example.com"
          required
        />
        <FieldError>Use the format name@example.com.</FieldError>
      </Field>

      <Field>
        <FieldLabel>Role</FieldLabel>
        <Select
          name="role"
          items={[
            { label: "Select your role", value: null },
            { label: "Developer", value: "developer" },
            { label: "Designer", value: "designer" },
            { label: "Product manager", value: "manager" },
            { label: "Other", value: "other" },
          ]}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectPopup>
            <SelectItem value="developer">Developer</SelectItem>
            <SelectItem value="designer">Designer</SelectItem>
            <SelectItem value="manager">Product manager</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectPopup>
        </Select>
        <FieldDescription>Optional.</FieldDescription>
      </Field>

      <Field>
        <FieldLabel>
          <Checkbox name="newsletter" />
          Send me product news
        </FieldLabel>
      </Field>

      <Button type="submit">Save profile</Button>
      <p className="text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </Form>
  );
}

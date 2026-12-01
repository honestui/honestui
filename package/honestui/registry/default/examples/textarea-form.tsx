"use client";

import * as React from "react";

import { Button } from "@/registry/default/ui/button";
import {
  Field,
  FieldControl,
  FieldError,
  FieldLabel,
} from "@/registry/default/ui/field";
import { Form } from "@/registry/default/ui/form";
import { Textarea } from "@/registry/default/ui/textarea";

export default function TextareaForm() {
  const [status, setStatus] = React.useState("");
  const [error, setError] = React.useState("");
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const message = String(formData.get("message") || "");
    if (!message.trim()) {
      setStatus("");
      setError("Write a message before you send.");
      inputRef.current?.focus();
      return;
    }
    setError("");
    setStatus(`Message sent (${message.length} characters).`);
  };

  return (
    <Form noValidate onSubmit={onSubmit} className="grid w-full max-w-80 gap-4">
      <Field invalid={Boolean(error)}>
        <FieldLabel>Message</FieldLabel>
        <FieldControl
          name="message"
          placeholder="What happened, and what did you expect?"
          required
          onChange={() => setError("")}
          render={<Textarea ref={inputRef} rows={4} />}
        />
        <FieldError match={Boolean(error)}>{error}</FieldError>
      </Field>
      <Button type="submit">Send message</Button>
      <p className="text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </Form>
  );
}

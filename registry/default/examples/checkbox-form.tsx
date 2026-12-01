"use client";

import * as React from "react";

import { Button } from "@/registry/default/ui/button";
import { Checkbox } from "@/registry/default/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/registry/default/ui/field";
import { Form } from "@/registry/default/ui/form";

export default function CheckboxFormDemo() {
  const [accepted, setAccepted] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [status, setStatus] = React.useState("");
  const checkboxRef = React.useRef<HTMLButtonElement>(null);

  return (
    <Form
      noValidate
      className="grid w-full max-w-64 gap-4"
      onSubmit={(event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(!accepted);
        setStatus(accepted ? "Account created." : "");
        if (!accepted) checkboxRef.current?.focus();
      }}
    >
      <Field name="terms" invalid={error}>
        <FieldLabel>
          <Checkbox
            ref={checkboxRef}
            required
            value="accepted"
            checked={accepted}
            onCheckedChange={(checked) => {
              setAccepted(checked);
              setError(false);
              setStatus("");
            }}
          />
          I accept the terms of service
        </FieldLabel>
        <FieldError match={error}>
          Accept the terms to create an account.
        </FieldError>
      </Field>
      <Button type="submit">Create account</Button>
      <p className="min-h-5 text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </Form>
  );
}

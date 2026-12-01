"use client";

import * as React from "react";

import { Button } from "@/registry/default/ui/button";
import { Checkbox } from "@/registry/default/ui/checkbox";
import { CheckboxGroup } from "@/registry/default/ui/checkbox";
import { Field, FieldItem, FieldLabel } from "@/registry/default/ui/field";
import { Fieldset, FieldsetLegend } from "@/registry/default/ui/fieldset";
import { Form } from "@/registry/default/ui/form";

export default function CheckboxGroupFormDemo() {
  const [status, setStatus] = React.useState("");
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const emails = formData.getAll("emails") as string[];
    setStatus(
      emails.length
        ? `Saved: ${emails.join(", ")}.`
        : "Saved. You will not receive any emails.",
    );
  };

  return (
    <Form onSubmit={onSubmit} className="grid w-full max-w-56 gap-4">
      <Field
        name="emails"
        className="gap-4"
        render={(props) => <Fieldset {...props} />}
      >
        <FieldsetLegend className="text-sm font-medium">
          Send me emails about
        </FieldsetLegend>
        <CheckboxGroup defaultValue={["comments"]}>
          <FieldItem>
            <FieldLabel>
              <Checkbox value="comments" />
              Comments
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel>
              <Checkbox value="mentions" />
              Mentions
            </FieldLabel>
          </FieldItem>
          <FieldItem>
            <FieldLabel>
              <Checkbox value="summary" />
              Weekly summary
            </FieldLabel>
          </FieldItem>
        </CheckboxGroup>
      </Field>
      <Button type="submit">Save choices</Button>
      <p className="text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </Form>
  );
}

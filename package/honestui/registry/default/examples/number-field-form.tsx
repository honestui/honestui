"use client";

import * as React from "react";
import { z } from "zod";

import { Button } from "@/registry/default/ui/button";
import { Field } from "@/registry/default/ui/field";
import { Form } from "@/registry/default/ui/form";
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from "@/registry/default/ui/number-field";

const schema = z.object({
  nights: z.coerce
    .number({ message: "Enter how many nights." })
    .min(1, { message: "Stay at least 1 night." })
    .max(28, { message: "Stays are limited to 28 nights." }),
});

type Errors = Record<string, string | string[]>;

function validateForm(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);
  const result = schema.safeParse(Object.fromEntries(formData.entries()));

  if (!result.success) {
    const { fieldErrors } = z.flattenError(result.error);
    return { errors: fieldErrors as Errors };
  }

  return {
    errors: {} as Errors,
    data: result.data,
  };
}

export default function NumberFieldFormDemo() {
  const [status, setStatus] = React.useState("");

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const response = validateForm(event);
    if (Object.keys(response.errors).length === 0) {
      setStatus(`Saved ${response.data?.nights} nights.`);
    } else {
      setStatus(String(response.errors.nights || "Check the number of nights."));
    }
  };

  return (
    <Form onSubmit={onSubmit} className="grid w-fit gap-4">
      <Field name="nights">
        <NumberField defaultValue={3} min={1} max={28}>
          <NumberFieldScrubArea label="Nights" />
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
      </Field>

      <Button type="submit">Save stay</Button>
      <p className="text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </Form>
  );
}

"use client";

import * as React from "react";
import { Info as InfoIcon } from "honestui/icons";

import { Button } from "@/registry/default/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
} from "@/registry/default/ui/card";
import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field";
import { Form } from "@/registry/default/ui/form";
import {
  Popover,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/default/ui/popover";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/registry/default/ui/select";

const frameworkOptions = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Remix", value: "remix" },
  { label: "Astro", value: "astro" },
];

export default function CardDemo() {
  const [status, setStatus] = React.useState("");

  return (
    <Card className="w-full max-w-[22rem]">
      <CardHeader>
        <div className="flex min-w-0 items-start justify-between gap-2">
          <CardTitle>Create project</CardTitle>
          <CardAction className="-me-1.5 -mt-0.5">
            <Popover>
              <PopoverTrigger
                aria-label="About project settings"
                render={<Button size="icon-sm" variant="ghost" className="text-muted-foreground" />}
              >
                <InfoIcon aria-hidden="true" />
              </PopoverTrigger>
              <PopoverPopup align="end">
                <PopoverTitle>Project settings</PopoverTitle>
                <PopoverDescription>
                  The name appears in your dashboard. The framework sets the build
                  command and output folder.
                </PopoverDescription>
              </PopoverPopup>
            </Popover>
          </CardAction>
        </div>
        <CardDescription>
          Choose a name and framework. You can change both later.
        </CardDescription>
      </CardHeader>
      <Form
        className="grid gap-5"
        onChange={() => setStatus("")}
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const framework = frameworkOptions.find((item) => item.value === data.get("framework"));
          setStatus(`Ready to create ${data.get("name")} with ${framework?.label}.`);
        }}
      >
        <CardPanel>
          <div className="flex flex-col gap-4">
            <Field>
              <FieldLabel required>Name</FieldLabel>
              <FieldControl name="name" required placeholder="Project name" />
            </Field>
            <Field>
              <FieldLabel>Framework</FieldLabel>
              <Select
                name="framework"
                items={frameworkOptions}
                defaultValue="next"
                onValueChange={() => setStatus("")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup>
                  {frameworkOptions.map(({ label, value }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>
            </Field>
          </div>
        </CardPanel>
        <CardFooter>
          <div className="grid w-full gap-3">
            <Button className="w-full" type="submit">
              Review project
            </Button>
            <p className="text-sm text-muted-foreground [overflow-wrap:anywhere] empty:sr-only" role="status">
              {status}
            </p>
          </div>
        </CardFooter>
      </Form>
    </Card>
  );
}

"use client";

import { useId, useState } from "react";

import {
  AlertDialog,
  AlertDialogBody,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Radio, RadioGroup } from "@/components/ui/radio-group";
import { Toggle, ToggleGroup } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

import { MARKS, TIME_ZONES, WEEK_STARTS, type MarkId, type Settings } from "./data";
import { ACTIONS, Choice, Group, Mark, PageHeading, Row } from "./ui";
import type { Workspace } from "./use-workspace";

const CONTROL = "w-64 max-sm:w-full";

export function General({ workspace }: { workspace: Workspace }) {
  const { draft, saved, update, members, problems } = workspace;
  const id = useId();
  const changed = (key: keyof Settings) => draft[key] !== saved[key];
  const problem = (setting: string) => problems.find((item) => item.setting === setting)?.text;
  const admins = members.filter((member) => ["owner", "admin"].includes(saved.memberRoles[member.id]));

  const exportSettings = () => {
    const file = new Blob(
      [
        JSON.stringify(
          {
            settings: { ...saved, memberRoles: undefined },
            members: members.map(({ name, email, id: member }) => ({
              name,
              email,
              role: saved.memberRoles[member],
            })),
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${saved.address}-settings.json`;
    link.click();
    URL.revokeObjectURL(url);
    workspace.recordExport();
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeading title="General" />

      <div className="flex flex-col gap-14">
        <Group>
          <Row
            changed={changed("name")}
            control={
              <Field className={CONTROL} invalid={problem("name") !== undefined}>
                <Input
                  id={`${id}-name`}
                  maxLength={40}
                  onChange={(event) => update({ name: event.target.value })}
                  value={draft.name}
                />
                {problem("name") && <FieldError match>{problem("name")}</FieldError>}
              </Field>
            }
            label="Name"
            labelFor={`${id}-name`}
            setting="name"
          />
          <Row
            changed={changed("address")}
            control={
              <Field className={CONTROL} invalid={problem("address") !== undefined}>
                <InputGroup>
                  <InputGroupAddon className="ps-3 pe-0">
                    <InputGroupText className="font-normal">app.osier.example/</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    className="[&_input]:ps-0!"
                    id={`${id}-address`}
                    onChange={(event) => update({ address: event.target.value.toLowerCase() })}
                    spellCheck={false}
                    value={draft.address}
                  />
                </InputGroup>
                {problem("address") && <FieldError match>{problem("address")}</FieldError>}
              </Field>
            }
            label="Address"
            labelFor={`${id}-address`}
            setting="address"
          />
          <Row
            changed={changed("mark")}
            control={
              <RadioGroup
                aria-labelledby={`${id}-mark`}
                className="flex flex-row gap-2.5"
                onValueChange={(value) => update({ mark: value as MarkId })}
                value={draft.mark}
              >
                {(Object.keys(MARKS) as MarkId[]).map((mark) => (
                  <label className="relative cursor-pointer rounded-[11px] has-[[data-checked]]:shadow-[0_0_0_2px_var(--page),0_0_0_3.5px_var(--hui-color-foreground-base-primary)] has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-4" key={mark}>
                    <Mark className="size-8 rounded-[9px]" color={mark} />
                    <Radio aria-label={MARKS[mark].name} className="absolute inset-0 size-full opacity-0" value={mark} />
                  </label>
                ))}
              </RadioGroup>
            }
            label="Mark color"
            labelId={`${id}-mark`}
            setting="mark"
          />
        </Group>

        <Group title="Defaults">
          <Row
            changed={changed("noticesTo")}
            control={
              <Choice
                className={CONTROL}
                label="Account notices go to"
                onChange={(noticesTo) => update({ noticesTo })}
                options={admins.map((member) => ({ value: member.id, label: member.name }))}
                value={draft.noticesTo}
              />
            }
            description="Invoices, outages, and security notices."
            label="Account notices go to"
            setting="notices"
          />
          <Row
            changed={changed("timeZone")}
            control={
              <Choice
                className={CONTROL}
                label="Time zone"
                onChange={(timeZone) => update({ timeZone })}
                options={TIME_ZONES}
                value={draft.timeZone}
              />
            }
            description="Used for due dates unless a person sets their own."
            label="Time zone"
            setting="time-zone"
          />
          <Row
            changed={changed("weekStart")}
            control={
              <ToggleGroup
                aria-labelledby={`${id}-week`}
                className={cn(CONTROL, "border-0 bg-[var(--wash)] shadow-none [&>*]:flex-1")}
                onValueChange={(next: string[]) => {
                  if (next[0]) update({ weekStart: next[0] as Settings["weekStart"] });
                }}
                value={[draft.weekStart]}
              >
                {WEEK_STARTS.map((day) => (
                  <Toggle key={day.value} value={day.value}>
                    {day.label}
                  </Toggle>
                ))}
              </ToggleGroup>
            }
            label="First day of the week"
            labelId={`${id}-week`}
            setting="week"
          />
        </Group>

        <Group title="Data">
          <Row
            control={
              <Button onClick={exportSettings} variant="outline">
                Download
              </Button>
            }
            description="Members, roles, and settings as a JSON file."
            inline
            label="Export settings"
            setting="export"
          />
          <Row
            control={
              workspace.deletion ? (
                <Button onClick={workspace.cancelDeletion} variant="outline">
                  Keep workspace
                </Button>
              ) : (
                <DeleteDialog name={saved.name} onConfirm={workspace.scheduleDeletion} />
              )
            }
            description={
              workspace.deletion
                ? `Scheduled for ${workspace.deletion}. Everyone can still sign in until then.`
                : "Removes every project, file, and member after 7 days."
            }
            inline
            label="Delete workspace"
            setting="delete"
          />
        </Group>
      </div>
    </div>
  );
}

function DeleteDialog({ name, onConfirm }: { name: string; onConfirm: () => void }) {
  const [typed, setTyped] = useState("");
  const inputId = useId();
  return (
    <AlertDialog onOpenChange={(open) => open && setTyped("")}>
      <AlertDialogTrigger render={<Button variant="destructive-outline" />}>Delete</AlertDialogTrigger>
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogBody className="flex flex-col gap-5">
          <AlertDialogDescription>
            The workspace is deleted in 7 days. You can change your mind until then.
          </AlertDialogDescription>
          <Field>
            <FieldLabel htmlFor={inputId}>Type {name} to confirm</FieldLabel>
            <Input
              autoComplete="off"
              id={inputId}
              onChange={(event) => setTyped(event.target.value)}
              spellCheck={false}
              value={typed}
            />
          </Field>
        </AlertDialogBody>
        <AlertDialogFooter className={ACTIONS}>
          <AlertDialogClose render={<Button variant="ghost" />}>Keep workspace</AlertDialogClose>
          <AlertDialogClose
            render={<Button disabled={typed.trim() !== name} onClick={onConfirm} variant="destructive" />}
          >
            Schedule deletion
          </AlertDialogClose>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
}

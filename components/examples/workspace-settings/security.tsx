"use client";

import { X } from "honestui/icons";
import { useId, useState } from "react";

import { AvatarGroup } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

import {
  PUBLIC_LINK_COUNT,
  PUBLIC_LINKS,
  SESSIONS,
  SIGN_ON,
  domainOf,
  list,
  plural,
  type Settings,
} from "./data";
import { Choice, Group, PageHeading, Person, Row, SECONDARY } from "./ui";
import type { Workspace } from "./use-workspace";

const CONTROL = "w-52 max-sm:w-full";
const DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

export function Security({ workspace }: { workspace: Workspace }) {
  const { draft, saved, update, members } = workspace;
  const id = useId();
  const changed = (key: keyof Settings) => draft[key] !== saved[key];
  const missing = members.filter((member) => !member.twoFactor);

  return (
    <div className="flex flex-col gap-8">
      <PageHeading title="Security" />

      <div className="flex flex-col gap-14">
        <Group title="Signing in">
          <Row
            changed={changed("requireTwoFactor")}
            control={
              <Switch
                aria-describedby={`${id}-coverage`}
                aria-labelledby={`${id}-two-factor`}
                checked={draft.requireTwoFactor}
                onCheckedChange={(requireTwoFactor) => update({ requireTwoFactor })}
              />
            }
            description="Everyone confirms with a second device when they sign in."
            label="Require two-factor authentication"
            inline
            labelId={`${id}-two-factor`}
            setting="two-factor"
          >
            <div className="mt-3 flex items-center gap-2.5" id={`${id}-coverage`}>
              {missing.length > 0 && (
                <AvatarGroup className="[--avatar-overlap:0.75em]">
                  {missing.map((member) => (
                    <Person className="size-5 text-[8px] [&_*]:text-[8px]" key={member.id} member={member} />
                  ))}
                </AvatarGroup>
              )}
              <p className={cn("min-w-0", SECONDARY)}>
                {missing.length === 0
                  ? `All ${members.length} members have it on.`
                  : `${list(missing.map((member) => member.name.split(" ")[0]))} ${missing.length === 1 ? "has" : "have"} not set it up.`}
              </p>
            </div>
          </Row>
          <Row
            changed={changed("singleSignOn")}
            control={
              <Choice
                className={CONTROL}
                label="Single sign-on"
                onChange={(value) => update({ singleSignOn: value as Settings["singleSignOn"] })}
                options={SIGN_ON}
                value={draft.singleSignOn}
              />
            }
            description="Sign in through your identity provider, over SAML."
            label="Single sign-on"
            setting="single-sign-on"
          />
          <Row
            changed={changed("session")}
            control={
              <Choice
                className={CONTROL}
                label="Session length"
                onChange={(session) => update({ session })}
                options={SESSIONS}
                value={draft.session}
              />
            }
            description="How long before people sign in again."
            label="Session length"
            setting="session"
          />
        </Group>

        <Group title="Sharing">
          <Row
            changed={changed("publicLinks")}
            control={
              <Choice
                className={CONTROL}
                label="Public links"
                onChange={(value) => update({ publicLinks: value as Settings["publicLinks"] })}
                options={PUBLIC_LINKS}
                value={draft.publicLinks}
              />
            }
            description={`${PUBLIC_LINK_COUNT} files are shared by link today.`}
            label="Public links"
            setting="public-links"
          />
          <Domains workspace={workspace} />
        </Group>
      </div>
    </div>
  );
}

function Domains({ workspace }: { workspace: Workspace }) {
  const { draft, saved, update, members } = workspace;
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const changed =
    draft.domains.length !== saved.domains.length ||
    draft.domains.some((domain) => !saved.domains.includes(domain));

  const add = () => {
    const domain = text.trim().toLowerCase().replace(/^@/, "");
    if (domain === "") return;
    if (!DOMAIN.test(domain)) return setProblem("Enter a domain, such as osier.example.");
    if (draft.domains.includes(domain)) return setProblem(`${domain} is already allowed.`);
    update({ domains: [...draft.domains, domain] });
    setText("");
    setProblem(null);
  };

  return (
    <Row
      changed={changed}
      description="People can be invited at these addresses."
      label="Email domains"
      setting="domains"
    >
      <ul className="mt-3 flex flex-col">
        {draft.domains.map((domain) => {
          const people = members.filter((member) => domainOf(member.email) === domain).length;
          const last = draft.domains.length === 1;
          return (
            <li className="flex min-h-10 items-center gap-4" key={domain}>
              <span className="min-w-0 flex-1 truncate text-sm leading-5">{domain}</span>
              <span className={cn("tabular-nums", SECONDARY)}>
                {people === 0 ? "No members" : plural(people, "member")}
              </span>
              <Button
                aria-label={last ? "One domain must stay" : `Remove ${domain}`}
                className="-me-1.5 text-[var(--hui-color-foreground-base-secondary)]"
                disabled={last}
                onClick={() => update({ domains: draft.domains.filter((item) => item !== domain) })}
                size="icon-sm"
                variant="link"
              >
                <X aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ul>
      <form
        className="mt-2 flex items-start gap-2"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <Field className="max-w-64" invalid={problem !== null}>
          <Input
            aria-label="Add a domain"
            onChange={(event) => {
              setText(event.target.value);
              setProblem(null);
            }}
            placeholder="Add a domain"
            spellCheck={false}
            value={text}
          />
          {problem && <FieldError match>{problem}</FieldError>}
        </Field>
        <Button disabled={text.trim() === ""} type="submit" variant="outline">
          Add
        </Button>
      </form>
    </Row>
  );
}

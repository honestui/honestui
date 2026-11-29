"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { OTPField } from "@/components/ui/otp-field";
import { cn } from "@/lib/utils";

import { CODE, COMMON } from "./data";
import { isEmail, meant } from "./model";
import { change, go, type Setup } from "./store";
import { FOCUS, SECONDARY, Title } from "./ui";

const LONG = 10;
const TEXT_BUTTON = cn(
  "min-h-8 cursor-pointer self-start rounded-sm text-[14px] leading-5 underline decoration-[var(--rule-strong)] underline-offset-4 hover:decoration-current",
  FOCUS,
);

export function Start({ setup, onProgress }: { setup: Setup; onProgress: (amount: number) => void }) {
  const { draft } = setup;
  const [email, setEmail] = useState(draft.email);
  const [password, setPassword] = useState("");
  const [shown, setShown] = useState(false);
  const [passkey, setPasskey] = useState(draft.passkey);
  const [waiting, setWaiting] = useState(false);
  const [tried, setTried] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const better = meant(email);
  const common = COMMON.has(password.toLowerCase());
  const missing = Math.max(0, LONG - password.length);
  const emailOk = isEmail(email);
  const passwordOk = passkey || (missing === 0 && !common);
  const emailProblem = tried && !emailOk ? "Enter an email like ana@example.com" : undefined;
  const passwordProblem = tried && !passwordOk && !common ? `${missing} more ${missing === 1 ? "character" : "characters"}` : undefined;

  // The door gives a little with each part that is right.
  useEffect(() => {
    onProgress((emailOk ? 0.5 : 0) + (passkey ? (emailOk ? 0.5 : 0) : Math.min(1, password.length / LONG) * (common ? 0 : 0.5)));
  }, [emailOk, passkey, password.length, common, onProgress]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (waiting) return;
    setTried(true);
    if (!emailOk) return form.current?.querySelector<HTMLElement>('input[type="email"]')?.focus();
    if (!passwordOk) return form.current?.querySelector<HTMLElement>('input[name="password"]')?.focus();
    setWaiting(true);
    window.setTimeout(
      () => {
        change({ email: email.trim(), passkey });
        setWaiting(false);
        go("code");
      },
      passkey ? 1100 : 500,
    );
  };

  return (
    <form className="flex flex-col gap-8" noValidate onSubmit={submit} ref={form}>
      <Title line="Tell us when you are open and what people can book. We make the page.">Open for bookings in four questions</Title>
      <div className="flex flex-col gap-5">
        <Field invalid={emailProblem !== undefined}>
          <FieldLabel>Email</FieldLabel>
          <Input autoComplete="email" onChange={(event) => setEmail(event.target.value)} size="lg" type="email" value={email} />
          {emailProblem && <FieldError className="text-[var(--problem)]!" match>{emailProblem}</FieldError>}
          {better && (
            <p className={SECONDARY} role="status">
              Did you mean{" "}
              <button
                className={cn("min-h-6 cursor-pointer rounded-sm text-[var(--hui-color-foreground-base-primary)] underline decoration-[var(--rule-strong)] underline-offset-4", FOCUS)}
                onClick={() => setEmail(better)}
                type="button"
              >
                {better}
              </button>
              ?
            </p>
          )}
        </Field>
        {passkey ? (
          <p className="rounded-[14px] bg-[var(--wash)] px-4 py-3.5 text-[15px] leading-6">
            You will sign in with this device. There is no password to remember.
          </p>
        ) : (
          <Field invalid={passwordProblem !== undefined || (tried && common)}>
            <FieldLabel>Password</FieldLabel>
            <InputGroup className="h-10">
              <InputGroupInput
                aria-describedby="password-hint"
                autoComplete="new-password"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                type={shown ? "text" : "password"}
                value={password}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton aria-pressed={shown} onClick={() => setShown(!shown)} size="sm">
                  {shown ? "Hide" : "Show"}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <div className="flex items-center gap-3 pt-1">
              <span aria-hidden="true" className="h-1 w-16 shrink-0 overflow-hidden rounded-full bg-[var(--faint)]">
                <span
                  className={cn(
                    "block h-full rounded-full transition-[width,background-color] duration-300",
                    common ? "bg-[var(--problem)]" : "bg-[var(--hui-color-foreground-base-primary)]",
                  )}
                  style={{ width: `${Math.min(1, password.length / LONG) * 100}%` }}
                />
              </span>
              <p
                className={cn("text-[13px] leading-5", common || passwordProblem ? "text-[var(--problem)]" : "text-[var(--hui-color-foreground-base-secondary)]")}
                id="password-hint"
              >
                {common
                  ? "On every list of common passwords"
                  : passwordProblem
                    ? passwordProblem
                    : password.length === 0
                      ? `At least ${LONG} characters`
                      : missing > 0
                        ? `${missing} more`
                        : "Long enough"}
              </p>
            </div>
          </Field>
        )}
      </div>
      <div className="flex flex-col gap-3">
        <Button aria-busy={waiting} className="w-full" size="lg" type="submit">
          {waiting ? (passkey ? "Waiting for this device" : "Creating account") : passkey ? "Create a passkey" : "Create account"}
        </Button>
        <button className={cn(TEXT_BUTTON, "self-center")} onClick={() => setPasskey(!passkey)} type="button">
          {passkey ? "Use a password instead" : "Use a passkey instead"}
        </button>
      </div>
      <p className="text-[13px] leading-5 text-pretty text-[var(--hui-color-foreground-base-secondary)]">
        Free until your first booking, then $9 a month. No card now.
      </p>
    </form>
  );
}

const WAIT = 30;

export function Code({ setup, onProgress }: { setup: Setup; onProgress: (amount: number) => void }) {
  const { draft } = setup;
  const [value, setValue] = useState("");
  const [problem, setProblem] = useState<string | undefined>();
  const checking = useRef(false);
  const field = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState(WAIT);
  const [again, setAgain] = useState(0);

  useEffect(() => {
    onProgress(value.length / CODE.length);
  }, [value, onProgress]);

  useEffect(() => {
    if (left <= 0) return;
    const timer = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);

  const check = (code: string) => {
    checking.current = true;
    window.setTimeout(() => {
      checking.current = false;
      if (code === CODE) {
        // Let the door swing open before going through it.
        onProgress(2.3);
        window.setTimeout(() => go("name"), 520);
        return;
      }
      setProblem("That is not the code we sent");
      setValue("");
      field.current?.querySelector("input")?.focus();
    }, 450);
  };

  return (
    <div className="flex flex-col gap-8">
      <Title
        line={
          <>
            We sent six digits to <span className="text-[var(--hui-color-foreground-base-primary)] [overflow-wrap:anywhere]">{draft.email}</span>. In
            this example they are{" "}
            <span className="text-[var(--hui-color-foreground-base-primary)] tabular-nums">
              {CODE.slice(0, 3)} {CODE.slice(3)}
            </span>
            .
          </>
        }
      >
        Check your email
      </Title>
      <Field className="w-fit" invalid={problem !== undefined} ref={field}>
        <FieldLabel>Code</FieldLabel>
        <OTPField
          length={6}
          onValueChange={(next) => {
            if (checking.current) return;
            setValue(next);
            if (next) setProblem(undefined);
            if (next.length === CODE.length) check(next);
          }}
          size="lg"
          value={value}
        />
        {problem && <FieldError className="text-[var(--problem)]!" match>{problem}</FieldError>}
      </Field>
      <div className="flex flex-col items-start gap-1">
        {left > 0 ? (
          <p className={cn("min-h-8 tabular-nums", SECONDARY)}>
            {again > 0 ? "Sent. " : ""}You can send it again in {left} s
          </p>
        ) : (
          <button
            className={TEXT_BUTTON}
            onClick={() => {
              setLeft(WAIT);
              setAgain(again + 1);
              setProblem(undefined);
            }}
            type="button"
          >
            Send it again
          </button>
        )}
        <button className={TEXT_BUTTON} onClick={() => go("start")} type="button">
          Change the email
        </button>
      </div>
    </div>
  );
}

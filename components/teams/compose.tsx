"use client";

import { useEffect, useState } from "react";

import landing from "@/components/landing/landing.module.css";
import styles from "@/components/teams/teams.module.css";

const BLANKS = [
  { key: "screen", label: "What the screen is", example: "bulk edit page" },
  { key: "problem", label: "What isn’t working", example: "hides failed rows" },
  { key: "when", label: "When you need it", example: "the spring sale" },
] as const;

type Key = (typeof BLANKS)[number]["key"];

/** A small copy button that sits in the sentence, right after the address. */
function CopyInline({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timeout = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  return (
    <>
      <button
        className={styles.copyInline}
        data-status={status}
        onClick={() =>
          // Clipboard access can be denied; the address can still be selected.
          navigator.clipboard.writeText(text).then(
            () => setStatus("copied"),
            () => setStatus("failed"),
          )
        }
        type="button"
      >
        {status === "copied"
          ? "Copied"
          : status === "failed"
            ? "Couldn’t copy"
            : "Copy"}
      </button>
      <span className="sr-only" role="status">
        {status === "copied"
          ? "Email address copied"
          : status === "failed"
            ? "Could not copy the email address"
            : ""}
      </span>
    </>
  );
}

/**
 * The page's close, as the landing page's is: white type over the footer's
 * wave, a dotted rule, and the actions. The line is the first email, with
 * three blanks. Whatever is typed goes into the message under its own
 * heading; a blank left empty leaves that line open to fill in the mail app.
 * Nothing is sent from the page.
 */
export function Compose({ email }: { email: string }) {
  const [values, setValues] = useState<Record<Key, string>>({
    screen: "",
    problem: "",
    when: "",
  });
  const filled = (key: Key) => values[key].trim();

  const subject = `Honest UI for Teams: ${filled("screen") || "one screen"}`;
  const body = [
    `What the screen does: ${filled("screen")}`,
    `What isn’t working: ${filled("problem")}`,
    `When we need it: ${filled("when")}`,
    "",
    "(A sanitized screenshot or a public link is welcome. No credentials, private repository links, or customer data.)",
  ].join("\n");
  const href = `mailto:${email}?${new URLSearchParams({ subject, body }).toString().replace(/\+/g, "%20")}`;

  const blank = (index: number) => {
    const item = BLANKS[index];
    return (
      <input
        aria-label={item.label}
        className={styles.blank}
        onChange={(event) =>
          setValues((prev) => ({ ...prev, [item.key]: event.target.value }))
        }
        placeholder={item.example}
        size={Math.max(values[item.key].length, item.example.length)}
        type="text"
        value={values[item.key]}
      />
    );
  };

  return (
    <section
      aria-labelledby="teams-start"
      className={`${landing.start} ${styles.close}`}
    >
      <h2 className={styles.closeAsk} id="teams-start">
        Got a screen in mind? Fill in the blanks.
      </h2>
      <p className={styles.closeLine}>
        Hi Connor, we have a {blank(0)} that {blank(1)}. We need it by{" "}
        {blank(2)}.
      </p>
      <div className={landing.startBar}>
        <p>
          Opens as an email to{" "}
          <a className={styles.address} href={`mailto:${email}`}>
            {email}
          </a>{" "}
          <CopyInline text={email} /> in your mail app. Leave out credentials
          and customer data.
        </p>
        <div className={`${landing.actions} ${styles.closeActions}`}>
          <a className={landing.seaButton} data-label="Send it" href={href}>
            Send it
          </a>
        </div>
      </div>
    </section>
  );
}

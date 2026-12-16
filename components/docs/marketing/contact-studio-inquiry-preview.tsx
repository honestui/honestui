"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import {
  ContactStudioInquiry,
  STUDIO_FIELDS,
  type ContactStudioInquiryProps,
} from "@/registry/default/marketing/blocks/contact-studio-inquiry";

function briefFor(start: string | null) {
  if (!start || !/^\d{4}-(0[1-9]|1[0-2])(-\d{2})?$/.test(start)) return;
  const week = start.length === 10;
  const iso = week ? start : start + "-01";
  const date = new Date(iso + "T12:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== iso) return;
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
    day: week ? "numeric" : undefined,
  }).format(date);
  return week
    ? `We’d like to request a place review for the week of ${formatted}.`
    : `We’d like to start our project in ${formatted}.`;
}

function Inquiry(props: ContactStudioInquiryProps) {
  const brief = briefFor(useSearchParams().get("start"));
  const fields = brief
    ? STUDIO_FIELDS.map((field) => (field.name === "project" ? { ...field, defaultValue: brief } : field))
    : undefined;
  return <ContactStudioInquiry key={brief} {...props} fields={fields} />;
}

export function ContactStudioInquiryPreview(props: ContactStudioInquiryProps) {
  return (
    <Suspense fallback={<ContactStudioInquiry {...props} />}>
      <Inquiry {...props} />
    </Suspense>
  );
}

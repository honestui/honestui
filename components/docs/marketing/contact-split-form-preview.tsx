"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import {
  CONTACT_FIELDS,
  ContactSplitForm,
  type ContactSplitFormProps,
} from "@/registry/default/marketing/blocks/contact-split-form";

function Message(props: ContactSplitFormProps) {
  const requested = useSearchParams().get("topic");
  const fields = CONTACT_FIELDS.map((field) =>
    field.name === "topic" && requested && field.options?.includes(requested)
      ? { ...field, defaultValue: requested }
      : field,
  );
  return <ContactSplitForm key={requested} {...props} fields={fields} />;
}

export function ContactSplitFormPreview(props: ContactSplitFormProps) {
  return (
    <Suspense fallback={<ContactSplitForm {...props} />}>
      <Message {...props} />
    </Suspense>
  );
}

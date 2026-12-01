import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/default/ui/field"

export default function FieldStates() {
  return (
    <div className="grid w-full max-w-2xl items-start gap-6 sm:grid-cols-2">
      <Field>
        <FieldLabel>
          Full name <span aria-hidden="true">*</span>
        </FieldLabel>
        <FieldControl placeholder="Ada Lovelace" required />
        <FieldDescription>Required</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>Email</FieldLabel>
        <FieldControl type="email" defaultValue="ada@example" />
        <FieldError match>
          Add the rest of the address, such as ada@example.com.
        </FieldError>
      </Field>
      <Field>
        <FieldLabel>Customer ID</FieldLabel>
        <FieldControl defaultValue="CUS-20418" readOnly />
        <FieldDescription>Read-only. You can select and copy it.</FieldDescription>
      </Field>
      <Field disabled>
        <FieldLabel>Company</FieldLabel>
        <FieldControl defaultValue="Aurora Labs" />
        <FieldDescription>Only the account owner can change this.</FieldDescription>
      </Field>
    </div>
  )
}

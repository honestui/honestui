import {
  Field,
  FieldControl,
  FieldError,
  FieldLabel,
} from "@/registry/default/ui/field"
import { Textarea } from "@/registry/default/ui/textarea"

export default function TextareaStates() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
      <Field disabled>
        <FieldLabel>Disabled</FieldLabel>
        <FieldControl
          render={<Textarea rows={3} />}
          placeholder="Comments are closed"
        />
      </Field>
      <Field>
        <FieldLabel>Read-only</FieldLabel>
        <FieldControl
          render={<Textarea rows={3} />}
          readOnly
          defaultValue="Imported from the signed contract."
        />
      </Field>
      <Field invalid>
        <FieldLabel>Invalid</FieldLabel>
        <FieldControl
          render={<Textarea rows={3} />}
          defaultValue="Broken"
        />
        <FieldError match>Describe the problem in a sentence.</FieldError>
      </Field>
    </div>
  )
}

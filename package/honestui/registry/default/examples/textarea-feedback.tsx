import {
  Field,
  FieldControl,
  FieldDescription,
  FieldLabel,
} from "@/registry/default/ui/field"
import { Textarea } from "@/registry/default/ui/textarea"

export default function TextareaFeedback() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel>Feedback</FieldLabel>
      <FieldControl
        render={<Textarea rows={4} />}
        placeholder="The export takes too long when…"
      />
      <FieldDescription>
        Goes to the product team. We read every message.
      </FieldDescription>
    </Field>
  )
}

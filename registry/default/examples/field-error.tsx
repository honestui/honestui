import {
  Field,
  FieldControl,
  FieldError,
  FieldLabel,
} from "@/registry/default/ui/field"

export default function FieldErrorDemo() {
  return (
    <Field className="w-full max-w-72" validationMode="onBlur">
      <FieldLabel>Email address</FieldLabel>
      <FieldControl type="email" placeholder="ada@example.com" required />
      <FieldError match="valueMissing">Enter your email address.</FieldError>
      <FieldError match="typeMismatch">
        Use the format name@example.com.
      </FieldError>
    </Field>
  )
}

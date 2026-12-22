import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/registry/default/ui/field"
import { Input } from "@/registry/default/ui/input"
import { Switch } from "@/registry/default/ui/switch"

export default function FieldHorizontal() {
  return (
    <FieldGroup className="w-full max-w-xl">
      <Field orientation="responsive">
        <FieldLabel>Workspace name</FieldLabel>
        <FieldDescription>Shown in the sidebar and in emails.</FieldDescription>
        <Input defaultValue="Northwind" autoComplete="organization" />
      </Field>
      <Field orientation="responsive">
        <FieldLabel>Support email</FieldLabel>
        <FieldDescription>Customers reply to this address.</FieldDescription>
        <Input type="email" placeholder="help@northwind.com" autoComplete="email" />
      </Field>
      <Field orientation="horizontal">
        <FieldLabel>Public profile</FieldLabel>
        <FieldDescription>Anyone with the link can see it.</FieldDescription>
        <Switch defaultChecked />
      </Field>
    </FieldGroup>
  )
}

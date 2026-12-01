import {
  Check as CheckIcon,
  CircleAlert as CircleAlertIcon,
  Clock as ClockIcon,
  LoaderCircle as LoaderCircleIcon,
} from "honestui/icons"

import { Badge } from "@/registry/default/ui/badge"

export default function BadgeWithIcon() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge variant="outline">
        <ClockIcon aria-hidden="true" />
        Scheduled
      </Badge>
      <Badge variant="info">
        <LoaderCircleIcon
          aria-hidden="true"
          className="motion-safe:animate-spin"
        />
        Publishing
      </Badge>
      <Badge variant="success">
        <CheckIcon aria-hidden="true" />
        Live
      </Badge>
      <Badge variant="error">
        <CircleAlertIcon aria-hidden="true" />
        Failed
      </Badge>
    </div>
  )
}

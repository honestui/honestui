import {
  ArrowRight as ArrowRightIcon,
  Download as DownloadIcon,
  Trash as TrashIcon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"

export default function ButtonWithIcon() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button>
        <DownloadIcon aria-hidden="true" />
        Download report
      </Button>
      <Button variant="outline">
        Next page
        <ArrowRightIcon aria-hidden="true" className="rtl:rotate-180" />
      </Button>
      <Button variant="destructive-outline">
        <TrashIcon aria-hidden="true" />
        Delete
      </Button>
    </div>
  )
}

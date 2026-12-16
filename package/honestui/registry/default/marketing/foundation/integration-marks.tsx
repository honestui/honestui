import * as React from "react"
import { Cloud, Signature, SlackFilled } from "honestui/icons"
import { Dropbox, GoogleDrive, GoogleGmail, Notion } from "honestui/logos"

/** Example marks share a square footprint. Replace any mark via the tool's mark prop. */
export const INTEGRATION_MARKS = {
  drive: <GoogleDrive className="size-full" />,
  notion: <Notion className="size-full" />,
  dropbox: <Dropbox className="size-full scale-110 rounded-[23%]" />,
  gmail: <GoogleGmail className="size-full" />,
  slack: (
    <SlackFilled className="size-full scale-110 text-[#2eb67d] [&>path]:fill-[#2eb67d] [&>path:nth-child(n+3)]:fill-[#36c5f0] [&>path:nth-child(n+5)]:fill-[#e01e5a] [&>path:nth-child(n+7)]:fill-[#ecb22e]" />
  ),
  salesforce: (
    <span className="relative grid size-full place-items-center text-[#069fe6]">
      <Cloud className="size-full scale-[1.24] fill-current" strokeWidth={1.5} />
      <svg viewBox="0 0 36 32" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        <text
          x="18"
          y="19.6"
          fill="white"
          fontFamily="system-ui, sans-serif"
          fontWeight="600"
          fontSize="6.1"
          textAnchor="middle"
        >
          salesforce
        </text>
      </svg>
    </span>
  ),
  docusign: (
    <span className="grid size-full place-items-center rounded-[23%] bg-[#3920ad] text-[#ffec7a]">
      <Signature strokeWidth={2} className="size-4/5" />
    </span>
  ),
  jira: (
    <svg className="size-full" viewBox="0 0 32 32" fill="none">
      <path fill="#0052cc" d="M2 17h13v13a7 7 0 0 1-7-7 6 6 0 0 1-6-6Z" />
      <path fill="#176bea" d="M9 10h13v13a7 7 0 0 1-7-7 6 6 0 0 1-6-6Z" />
      <path fill="#3183ff" d="M16 3h13v13a7 7 0 0 1-7-7 6 6 0 0 1-6-6Z" />
    </svg>
  ),
} satisfies Record<string, React.ReactNode>

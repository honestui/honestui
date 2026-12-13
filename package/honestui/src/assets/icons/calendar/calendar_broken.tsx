/** Auto-generated - Do not edit */
import React from 'react';

export interface CalendarBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CalendarBroken = React.forwardRef<SVGSVGElement, CalendarBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 13V7Q3 5 5 5H19Q21 5 21 7V19Q21 21 19 21H12M7 21Q3 21 3 18M8 3V7M16 3V7M7 11H17" />
    </svg>
  )
);
CalendarBroken.displayName = "CalendarBroken";
export const CalendarBrokenMetadata = {
  id: "calendar_broken",
  baseId: "calendar",
  variant: "broken",
  name: "Calendar",
  category: "calendar",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CalendarBroken;

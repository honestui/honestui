/** Auto-generated - Do not edit */
import React from 'react';

export interface CalendarDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CalendarDuotone = React.forwardRef<SVGSVGElement, CalendarDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 10V7Q3 5 5 5H19Q21 5 21 7V10Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M3 10V19Q3 21 5 21H19Q21 21 21 19V10M8 3V7M16 3V7M8 15H10" />
    </svg>
  )
);
CalendarDuotone.displayName = "CalendarDuotone";
export const CalendarDuotoneMetadata = {
  id: "calendar_duotone",
  baseId: "calendar",
  variant: "duotone",
  name: "Calendar",
  category: "calendar",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CalendarDuotone;

/** Auto-generated - Do not edit */
import React from 'react';

export interface CalendarSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CalendarSharp = React.forwardRef<SVGSVGElement, CalendarSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 5H21V21H3ZM3 10H21M8 2V7M16 2V7M7 15H10M14 15H17" />
    </svg>
  )
);
CalendarSharp.displayName = "CalendarSharp";
export const CalendarSharpMetadata = {
  id: "calendar_sharp",
  baseId: "calendar",
  variant: "sharp",
  name: "Calendar",
  category: "calendar",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CalendarSharp;

/** Auto-generated - Do not edit */
import React from 'react';

export interface CalendarStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CalendarStencil = React.forwardRef<SVGSVGElement, CalendarStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M2 5H6V2H9V5H15V2H18V5H22V10H2ZM2 12H6V18H11V22H2ZM22 12H18V18H13V22H22ZM9 12H15V16H9Z" />
    </svg>
  )
);
CalendarStencil.displayName = "CalendarStencil";
export const CalendarStencilMetadata = {
  id: "calendar_stencil",
  baseId: "calendar",
  variant: "stencil",
  name: "Calendar",
  category: "calendar",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CalendarStencil;

/** Auto-generated - Do not edit */
import React from 'react';

export interface CalendarBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CalendarBubble = React.forwardRef<SVGSVGElement, CalendarBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 13Q1 4 9 4H15Q23 4 22 13Q23 22 15 22H9Q1 22 2 13ZM8 2V7M16 2V7M6 11H18M8 16H10" />
    </svg>
  )
);
CalendarBubble.displayName = "CalendarBubble";
export const CalendarBubbleMetadata = {
  id: "calendar_bubble",
  baseId: "calendar",
  variant: "bubble",
  name: "Calendar",
  category: "calendar",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CalendarBubble;

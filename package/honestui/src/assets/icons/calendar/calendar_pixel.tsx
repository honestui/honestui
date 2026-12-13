/** Auto-generated - Do not edit */
import React from 'react';

export interface CalendarPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CalendarPixel = React.forwardRef<SVGSVGElement, CalendarPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M6 2h2v2H6ZM16 2h2v2H16ZM2 4h20v2H2ZM2 6h2v2H2ZM6 6h2v2H6ZM16 6h2v2H16ZM20 6h2v2H20ZM2 8h2v2H2ZM20 8h2v2H20ZM2 10h20v2H2ZM2 12h2v2H2ZM20 12h2v2H20ZM2 14h2v2H2ZM6 14h4v2H6ZM14 14h4v2H14ZM20 14h2v2H20ZM2 16h2v2H2ZM20 16h2v2H20ZM2 18h2v2H2ZM20 18h2v2H20ZM2 20h20v2H2Z" />
    </svg>
  )
);
CalendarPixel.displayName = "CalendarPixel";
export const CalendarPixelMetadata = {
  id: "calendar_pixel",
  baseId: "calendar",
  variant: "pixel",
  name: "Calendar",
  category: "calendar",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CalendarPixel;

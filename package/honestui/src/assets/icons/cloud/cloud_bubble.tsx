/** Auto-generated - Do not edit */
import React from 'react';

export interface CloudBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CloudBubble = React.forwardRef<SVGSVGElement, CloudBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 19C0 19 0 10 5 10C5 2 16 2 17 9C24 8 24 19 18 19Q12 21 6 19ZM8 10Q8 8 10 8" />
    </svg>
  )
);
CloudBubble.displayName = "CloudBubble";
export const CloudBubbleMetadata = {
  id: "cloud_bubble",
  baseId: "cloud",
  variant: "bubble",
  name: "Cloud",
  category: "cloud",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CloudBubble;

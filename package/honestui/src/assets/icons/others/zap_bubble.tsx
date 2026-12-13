/** Auto-generated - Do not edit */
import React from 'react';

export interface ZapBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const ZapBubble = React.forwardRef<SVGSVGElement, ZapBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M11 4Q17 -1 15 8Q24 7 20 12L13 20Q7 25 9 16Q0 17 4 12Z" />
    </svg>
  )
);
ZapBubble.displayName = "ZapBubble";
export const ZapBubbleMetadata = {
  id: "zap_bubble",
  baseId: "zap",
  variant: "bubble",
  name: "Zap",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default ZapBubble;

/** Auto-generated - Do not edit */
import React from 'react';

export interface PlayBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const PlayBubble = React.forwardRef<SVGSVGElement, PlayBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 12C4 1 6 0 15 5Q28 12 15 19C6 24 4 23 4 12ZM8 11V8" />
    </svg>
  )
);
PlayBubble.displayName = "PlayBubble";
export const PlayBubbleMetadata = {
  id: "play_bubble",
  baseId: "play",
  variant: "bubble",
  name: "Play",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default PlayBubble;

/** Auto-generated - Do not edit */
import React from 'react';

export interface PlayBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const PlayBroken = React.forwardRef<SVGSVGElement, PlayBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 8V3L21 12L6 21V13" />
    </svg>
  )
);
PlayBroken.displayName = "PlayBroken";
export const PlayBrokenMetadata = {
  id: "play_broken",
  baseId: "play",
  variant: "broken",
  name: "Play",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default PlayBroken;

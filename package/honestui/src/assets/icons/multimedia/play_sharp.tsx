/** Auto-generated - Do not edit */
import React from 'react';

export interface PlaySharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const PlaySharp = React.forwardRef<SVGSVGElement, PlaySharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M5 3L21 12L5 21Z" />
    </svg>
  )
);
PlaySharp.displayName = "PlaySharp";
export const PlaySharpMetadata = {
  id: "play_sharp",
  baseId: "play",
  variant: "sharp",
  name: "Play",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default PlaySharp;

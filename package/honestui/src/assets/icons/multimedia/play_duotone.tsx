/** Auto-generated - Do not edit */
import React from 'react';

export interface PlayDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const PlayDuotone = React.forwardRef<SVGSVGElement, PlayDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M6 3L21 12L6 21Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M10 10V14" />
    </svg>
  )
);
PlayDuotone.displayName = "PlayDuotone";
export const PlayDuotoneMetadata = {
  id: "play_duotone",
  baseId: "play",
  variant: "duotone",
  name: "Play",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default PlayDuotone;

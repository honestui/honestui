/** Auto-generated - Do not edit */
import React from 'react';

export interface PlayPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const PlayPixel = React.forwardRef<SVGSVGElement, PlayPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M3 2h4v2H3ZM3 4h2v2H3ZM7 4h4v2H7ZM3 6h2v2H3ZM11 6h4v2H11ZM3 8h2v2H3ZM15 8h4v2H15ZM3 10h2v2H3ZM19 10h2v2H19ZM3 12h2v2H3ZM19 12h2v2H19ZM3 14h2v2H3ZM15 14h4v2H15ZM3 16h2v2H3ZM11 16h4v2H11ZM3 18h2v2H3ZM7 18h4v2H7ZM3 20h4v2H3Z" />
    </svg>
  )
);
PlayPixel.displayName = "PlayPixel";
export const PlayPixelMetadata = {
  id: "play_pixel",
  baseId: "play",
  variant: "pixel",
  name: "Play",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default PlayPixel;

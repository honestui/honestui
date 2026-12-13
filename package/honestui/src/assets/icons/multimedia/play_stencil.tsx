/** Auto-generated - Do not edit */
import React from 'react';

export interface PlayStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const PlayStencil = React.forwardRef<SVGSVGElement, PlayStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M4 2L11 6V18L4 22ZM13 7L22 12L13 17Z" />
    </svg>
  )
);
PlayStencil.displayName = "PlayStencil";
export const PlayStencilMetadata = {
  id: "play_stencil",
  baseId: "play",
  variant: "stencil",
  name: "Play",
  category: "multimedia",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default PlayStencil;

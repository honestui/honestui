/** Auto-generated - Do not edit */
import React from 'react';

export interface TrashPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const TrashPixel = React.forwardRef<SVGSVGElement, TrashPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M8 2h8v2H8ZM2 4h20v2H2ZM4 8h2v2H4ZM18 8h2v2H18ZM4 10h2v2H4ZM8 10h2v2H8ZM14 10h2v2H14ZM18 10h2v2H18ZM4 12h2v2H4ZM8 12h2v2H8ZM14 12h2v2H14ZM18 12h2v2H18ZM4 14h2v2H4ZM8 14h2v2H8ZM14 14h2v2H14ZM18 14h2v2H18ZM4 16h2v2H4ZM8 16h2v2H8ZM14 16h2v2H14ZM18 16h2v2H18ZM4 18h2v2H4ZM18 18h2v2H18ZM4 20h16v2H4Z" />
    </svg>
  )
);
TrashPixel.displayName = "TrashPixel";
export const TrashPixelMetadata = {
  id: "trash_pixel",
  baseId: "trash",
  variant: "pixel",
  name: "Trash",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default TrashPixel;

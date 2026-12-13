/** Auto-generated - Do not edit */
import React from 'react';

export interface TrashDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const TrashDuotone = React.forwardRef<SVGSVGElement, TrashDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 7H19L18 20Q18 22 16 22H8Q6 22 6 20Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M3 7H21M9 6V3H15V6M10 11V17M14 11V17" />
    </svg>
  )
);
TrashDuotone.displayName = "TrashDuotone";
export const TrashDuotoneMetadata = {
  id: "trash_duotone",
  baseId: "trash",
  variant: "duotone",
  name: "Trash",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default TrashDuotone;

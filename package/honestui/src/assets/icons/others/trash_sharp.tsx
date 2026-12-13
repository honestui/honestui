/** Auto-generated - Do not edit */
import React from 'react';

export interface TrashSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const TrashSharp = React.forwardRef<SVGSVGElement, TrashSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 6H21M9 6V2H15V6M5 6L6 22H18L19 6M10 10V18M14 10V18" />
    </svg>
  )
);
TrashSharp.displayName = "TrashSharp";
export const TrashSharpMetadata = {
  id: "trash_sharp",
  baseId: "trash",
  variant: "sharp",
  name: "Trash",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default TrashSharp;

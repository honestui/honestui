/** Auto-generated - Do not edit */
import React from 'react';

export interface TrashBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const TrashBroken = React.forwardRef<SVGSVGElement, TrashBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 6H13M17 6H21M9 3H15M5 10L6 19Q6 21 8 21H16Q18 21 18 19L19 10M12 11V16" />
    </svg>
  )
);
TrashBroken.displayName = "TrashBroken";
export const TrashBrokenMetadata = {
  id: "trash_broken",
  baseId: "trash",
  variant: "broken",
  name: "Trash",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default TrashBroken;

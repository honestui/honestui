/** Auto-generated - Do not edit */
import React from 'react';

export interface EyeBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const EyeBroken = React.forwardRef<SVGSVGElement, EyeBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 12Q12 -4 22 12Q19 17 15 19M10 20Q5 18 4 15M12 9A3 3 0 1 1 9 12" />
    </svg>
  )
);
EyeBroken.displayName = "EyeBroken";
export const EyeBrokenMetadata = {
  id: "eye_broken",
  baseId: "eye",
  variant: "broken",
  name: "Eye",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default EyeBroken;

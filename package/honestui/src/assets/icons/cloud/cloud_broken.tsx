/** Auto-generated - Do not edit */
import React from 'react';

export interface CloudBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const CloudBroken = React.forwardRef<SVGSVGElement, CloudBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8 19H7A5 5 0 0 1 5 9.5A7 7 0 0 1 17 7M18 10A4.5 4.5 0 0 1 18 19H13" />
    </svg>
  )
);
CloudBroken.displayName = "CloudBroken";
export const CloudBrokenMetadata = {
  id: "cloud_broken",
  baseId: "cloud",
  variant: "broken",
  name: "Cloud",
  category: "cloud",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default CloudBroken;

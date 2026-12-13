/** Auto-generated - Do not edit */
import React from 'react';

export interface SearchDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SearchDuotone = React.forwardRef<SVGSVGElement, SearchDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M16 16L21 21" />
    </svg>
  )
);
SearchDuotone.displayName = "SearchDuotone";
export const SearchDuotoneMetadata = {
  id: "search_duotone",
  baseId: "search",
  variant: "duotone",
  name: "Search",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SearchDuotone;

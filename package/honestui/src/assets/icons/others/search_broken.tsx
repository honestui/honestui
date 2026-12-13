/** Auto-generated - Do not edit */
import React from 'react';

export interface SearchBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SearchBroken = React.forwardRef<SVGSVGElement, SearchBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 9A7.5 7.5 0 1 1 5 16M16 16L21 21" />
    </svg>
  )
);
SearchBroken.displayName = "SearchBroken";
export const SearchBrokenMetadata = {
  id: "search_broken",
  baseId: "search",
  variant: "broken",
  name: "Search",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SearchBroken;

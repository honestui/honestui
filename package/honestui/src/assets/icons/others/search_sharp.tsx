/** Auto-generated - Do not edit */
import React from 'react';

export interface SearchSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SearchSharp = React.forwardRef<SVGSVGElement, SearchSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M3 7L7 3H14L18 7V14L14 18H7L3 14ZM16 16L21 21" />
    </svg>
  )
);
SearchSharp.displayName = "SearchSharp";
export const SearchSharpMetadata = {
  id: "search_sharp",
  baseId: "search",
  variant: "sharp",
  name: "Search",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SearchSharp;

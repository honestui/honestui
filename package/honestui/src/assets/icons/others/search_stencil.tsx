/** Auto-generated - Do not edit */
import React from 'react';

export interface SearchStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SearchStencil = React.forwardRef<SVGSVGElement, SearchStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M9 2A8.5 8.5 0 0 0 9 19V15A4.6 4.6 0 0 1 9 6ZM12 2A8.5 8.5 0 0 1 12 19V15A4.6 4.6 0 0 0 12 6ZM16 19L19 16L23 20L20 23Z" />
    </svg>
  )
);
SearchStencil.displayName = "SearchStencil";
export const SearchStencilMetadata = {
  id: "search_stencil",
  baseId: "search",
  variant: "stencil",
  name: "Search",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SearchStencil;

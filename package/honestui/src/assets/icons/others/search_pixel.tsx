/** Auto-generated - Do not edit */
import React from 'react';

export interface SearchPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SearchPixel = React.forwardRef<SVGSVGElement, SearchPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M6 2h8v2H6ZM4 4h2v2H4ZM14 4h2v2H14ZM2 6h2v2H2ZM16 6h2v2H16ZM2 8h2v2H2ZM16 8h2v2H16ZM2 10h2v2H2ZM16 10h2v2H16ZM2 12h2v2H2ZM16 12h2v2H16ZM4 14h2v2H4ZM14 14h2v2H14ZM6 16h8v2H6ZM16 16h2v2H16ZM18 18h2v2H18ZM20 20h2v2H20Z" />
    </svg>
  )
);
SearchPixel.displayName = "SearchPixel";
export const SearchPixelMetadata = {
  id: "search_pixel",
  baseId: "search",
  variant: "pixel",
  name: "Search",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SearchPixel;

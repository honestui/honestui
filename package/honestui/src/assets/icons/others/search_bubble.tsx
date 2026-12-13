/** Auto-generated - Do not edit */
import React from 'react';

export interface SearchBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const SearchBubble = React.forwardRef<SVGSVGElement, SearchBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 14C22 3 8 -2 3 7C0 14 7 21 14 18C17 21 19 24 21 21Q23 19 18 14ZM6 10Q6 7 9 6" />
    </svg>
  )
);
SearchBubble.displayName = "SearchBubble";
export const SearchBubbleMetadata = {
  id: "search_bubble",
  baseId: "search",
  variant: "bubble",
  name: "Search",
  category: "others",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default SearchBubble;

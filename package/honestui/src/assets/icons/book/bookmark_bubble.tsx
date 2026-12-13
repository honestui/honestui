/** Auto-generated - Do not edit */
import React from 'react';

export interface BookmarkBubbleProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BookmarkBubble = React.forwardRef<SVGSVGElement, BookmarkBubbleProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 9Q3 2 12 2Q21 2 20 9V18Q20 24 15 20Q12 17 9 20Q4 24 4 18ZM8 8Q8 6 10 6" />
    </svg>
  )
);
BookmarkBubble.displayName = "BookmarkBubble";
export const BookmarkBubbleMetadata = {
  id: "bookmark_bubble",
  baseId: "bookmark",
  variant: "bubble",
  name: "Bookmark",
  category: "book",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BookmarkBubble;

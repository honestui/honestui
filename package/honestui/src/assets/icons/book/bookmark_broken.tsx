/** Auto-generated - Do not edit */
import React from 'react';

export interface BookmarkBrokenProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BookmarkBroken = React.forwardRef<SVGSVGElement, BookmarkBrokenProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 12V5Q5 3 7 3H17Q19 3 19 5V21L12 17L5 21V17" />
    </svg>
  )
);
BookmarkBroken.displayName = "BookmarkBroken";
export const BookmarkBrokenMetadata = {
  id: "bookmark_broken",
  baseId: "bookmark",
  variant: "broken",
  name: "Bookmark",
  category: "book",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BookmarkBroken;

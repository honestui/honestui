/** Auto-generated - Do not edit */
import React from 'react';

export interface BookmarkDuotoneProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BookmarkDuotone = React.forwardRef<SVGSVGElement, BookmarkDuotoneProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 4Q5 2 7 2H17Q19 2 19 4V21L12 17L5 21Z" fill="currentColor" fillOpacity="0.25" />
      <path d="M9 7H15" />
    </svg>
  )
);
BookmarkDuotone.displayName = "BookmarkDuotone";
export const BookmarkDuotoneMetadata = {
  id: "bookmark_duotone",
  baseId: "bookmark",
  variant: "duotone",
  name: "Bookmark",
  category: "book",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BookmarkDuotone;

/** Auto-generated - Do not edit */
import React from 'react';

export interface BookmarkSharpProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BookmarkSharp = React.forwardRef<SVGSVGElement, BookmarkSharpProps>(
  ({ size = 24, strokeWidth = 2, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" {...props}>
      <path d="M5 3H19V21L12 15L5 21Z" />
    </svg>
  )
);
BookmarkSharp.displayName = "BookmarkSharp";
export const BookmarkSharpMetadata = {
  id: "bookmark_sharp",
  baseId: "bookmark",
  variant: "sharp",
  name: "Bookmark",
  category: "book",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BookmarkSharp;

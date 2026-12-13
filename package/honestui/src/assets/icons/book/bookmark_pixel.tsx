/** Auto-generated - Do not edit */
import React from 'react';

export interface BookmarkPixelProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BookmarkPixel = React.forwardRef<SVGSVGElement, BookmarkPixelProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M4 2h16v2H4ZM4 4h2v2H4ZM18 4h2v2H18ZM4 6h2v2H4ZM18 6h2v2H18ZM4 8h2v2H4ZM18 8h2v2H18ZM4 10h2v2H4ZM18 10h2v2H18ZM4 12h2v2H4ZM18 12h2v2H18ZM4 14h2v2H4ZM18 14h2v2H18ZM4 16h2v2H4ZM10 16h4v2H10ZM18 16h2v2H18ZM4 18h2v2H4ZM8 18h2v2H8ZM14 18h2v2H14ZM18 18h2v2H18ZM4 20h4v2H4ZM16 20h4v2H16Z" />
    </svg>
  )
);
BookmarkPixel.displayName = "BookmarkPixel";
export const BookmarkPixelMetadata = {
  id: "bookmark_pixel",
  baseId: "bookmark",
  variant: "pixel",
  name: "Bookmark",
  category: "book",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BookmarkPixel;

/** Auto-generated - Do not edit */
import React from 'react';

export interface BookmarkStencilProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number;
}

export const BookmarkStencil = React.forwardRef<SVGSVGElement, BookmarkStencilProps>(
  ({ size = 24, ...props }, ref) => (
    <svg xmlns="http://www.w3.org/2000/svg" ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" {...props}>
      <path d="M4 2H11V17L4 22ZM20 2H13V17L20 22Z" />
    </svg>
  )
);
BookmarkStencil.displayName = "BookmarkStencil";
export const BookmarkStencilMetadata = {
  id: "bookmark_stencil",
  baseId: "bookmark",
  variant: "stencil",
  name: "Bookmark",
  category: "book",
  tags: [],
  viewBox: "0 0 24 24"
} as const;

export default BookmarkStencil;

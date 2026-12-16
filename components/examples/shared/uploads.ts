import * as React from "react";
import type { Picture } from "./media";

export type LocalFile = Picture & { document?: boolean; excerpt?: string };
export const excerptLimit = 32 * 1024;

// Keep files in the browser. Decode bitmaps and render plain text as text only.
export function useLocalFiles() {
  const urls = React.useRef(new Set<string>());
  React.useEffect(() => {
    const files = urls.current;
    return () => {
      files.forEach((url) => URL.revokeObjectURL(url));
      files.clear();
    };
  }, []);

  return async (file: File): Promise<LocalFile> => {
    const src = URL.createObjectURL(file);
    urls.current.add(src);
    const item = { src, name: file.name, alt: file.name, bytes: file.size };
    if (/^image\/(png|jpe?g|webp|gif|avif)$/i.test(file.type)) {
      const img = new Image();
      img.src = src;
      try {
        await img.decode();
        if (urls.current.has(src))
          return { ...item, width: img.naturalWidth, height: img.naturalHeight };
      } catch {
        // An invalid image can still be kept and downloaded like any other file.
      }
    }
    const text =
      /^(text\/(plain|markdown|csv)|application\/json)$/i.test(file.type) ||
      /\.(txt|md|csv|json)$/i.test(file.name);
    const excerpt = text
      ? await file
          .slice(0, excerptLimit)
          .text()
          .catch(() => undefined)
      : undefined;
    return { ...item, document: true, width: 0, height: 0, excerpt };
  };
}

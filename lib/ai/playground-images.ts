import type { IntelligentImage } from "@/registry/honest-ai/generative/runtime/core/intelligent/types";

/**
 * The public playground resolves only named assets it already serves. A
 * search phrase from a conversation never becomes a URL or leaves this site.
 */
export const playgroundImages: ReadonlyMap<string, IntelligentImage> = new Map([
  ["colored glass", { src: "/marketing/glass.webp", width: 1800, height: 1350 }],
  ["ceramics", { src: "/marketing/vessels.webp", width: 1800, height: 1350 }],
  ["mountain night", { src: "/marketing/highlands.webp", width: 1942, height: 809 }],
  ["courtyard", { src: "/marketing/courtyard.webp", width: 2400, height: 1200 }],
  ["museum", { src: "/marketing/museum.webp", width: 1774, height: 887 }],
  ["email app", { src: "/landing/mail-1x.webp" }],
  ["calendar app", { src: "/landing/calendar-1x.webp" }],
  ["file manager", { src: "/landing/file-manager-1x.webp" }],
  ["analytics dashboard", { src: "/landing/analytics-dashboard-1x.webp" }],
  ["chat interface", { src: "/landing/ai-chat-1x.webp" }],
]);

export const playgroundImageOptions = { images: [...playgroundImages.keys()] };

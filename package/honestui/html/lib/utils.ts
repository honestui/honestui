import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// The registry components import `cn` from "@/lib/utils". The site and every
// consumer app supply that file; the capture harness aliases it here.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

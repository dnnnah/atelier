import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Returns the 480px WebP thumbnail path for local `/img/*.webp` assets,
 * falling back to the original URL for custom/data URLs.
 */
export function getThumbUrl(url?: string): string | undefined {
  if (!url) return url;
  if (url.startsWith("/img/") && url.endsWith(".webp")) {
    return url.replace("/img/", "/img-thumb/");
  }
  return url;
}

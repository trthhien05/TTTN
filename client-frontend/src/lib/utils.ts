import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getImageUrl(url: string | null | undefined): string {
  if (!url) return "/placeholder-product.png";
  if (url.startsWith("http")) return url;
  // If it's a relative path from the backend
  return `http://localhost:8900${url.startsWith("/") ? "" : "/"}${url}`;
}

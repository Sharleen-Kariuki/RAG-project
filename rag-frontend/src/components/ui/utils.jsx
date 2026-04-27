import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS classes without conflicts.
 * Uses clsx for conditional classes and tailwind-merge to handle overrides.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
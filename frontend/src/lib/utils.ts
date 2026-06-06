import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind classes with conflict resolution.
 * Combines clsx (conditional classes) with tailwind-merge (deduplication).
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a decimal score as a percentage string.
 */
export function formatScore(score: number): string {
  return `${Math.round(score)}%`;
}

/**
 * Get the color token based on a score value.
 */
export function getScoreColor(score: number): string {
  if (score >= 70) return "text-success";
  if (score >= 45) return "text-warning";
  return "text-error";
}

/**
 * Get the color token for a priority level.
 */
export function getPriorityColor(priority: string): string {
  if (priority.toLowerCase().includes("critical")) return "text-error";
  if (priority.toLowerCase().includes("nice")) return "text-warning";
  return "text-info";
}

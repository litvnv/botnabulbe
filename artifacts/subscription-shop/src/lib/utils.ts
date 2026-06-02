import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function productSlug(brand: string, tier: string): string {
  return `${brand}-${tier}`;
}

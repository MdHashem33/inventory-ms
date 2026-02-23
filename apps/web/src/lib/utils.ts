import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export const STATUS_LABELS: Record<string, string> = { IN_STOCK: 'In Stock', LOW_STOCK: 'Low Stock', ORDERED: 'Ordered', DISCONTINUED: 'Discontinued' };
export const STATUS_COLORS: Record<string, string> = {
  IN_STOCK: 'bg-green-100 text-green-700',
  LOW_STOCK: 'bg-yellow-100 text-yellow-700',
  ORDERED: 'bg-blue-100 text-blue-700',
  DISCONTINUED: 'bg-red-100 text-red-700',
};
export const ROLE_COLORS: Record<string, string> = { ADMIN: 'bg-red-100 text-red-700', MANAGER: 'bg-blue-100 text-blue-700', STAFF: 'bg-green-100 text-green-700' };

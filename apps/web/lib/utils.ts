import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNpr(paisa: number) {
  return `Rs. ${paisa.toLocaleString('en-NP')}`;
}

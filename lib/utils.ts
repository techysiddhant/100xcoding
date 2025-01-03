import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export const sliceText = (text: string, count: number = 30) => {
  return text.length > count ? `${text.slice(0, count)}...` : text;
};

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export * from "./tokens/theme";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

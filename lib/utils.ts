import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const delay = (timeout = 200) => {
  return new Promise((resolve) => {
    setTimeout(resolve, timeout)
  })
}
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Resolve a content asset path against the configured Vite base so images,
 * videos and other static files load correctly on GitHub Pages subpaths.
 * Absolute paths in calendar.json (e.g. "/images/cover/intro.jpg") are mapped
 * onto the deployment base; remote/data URLs pass through untouched.
 */
export function assetUrl(src: string): string {
  if (!src) return src
  if (src.startsWith('http') || src.startsWith('data:') || src.startsWith('blob:')) return src
  const base = import.meta.env.BASE_URL ?? '/'
  if (src.startsWith('/')) return `${base}${src.slice(1)}`
  return `${base}${src}`
}

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface StampProps {
  children: ReactNode
  className?: string
  color?: string
}

/** A small rotated rubber-stamp-like label, echoing zine / concert-poster ornament. */
export function Stamp({ children, className, color = 'var(--color-burgundy)' }: StampProps) {
  return (
    <span
      className={cn('inline-flex -rotate-2 rounded border px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest', className)}
      style={{ color, borderColor: color }}
    >
      {children}
    </span>
  )
}

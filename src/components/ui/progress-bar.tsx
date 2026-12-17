import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number // 0..100
  color?: string
  className?: string
  trackClassName?: string
}

export function ProgressBar({ value, color = 'var(--color-burgundy)', className, trackClassName }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-black/10', trackClassName, className)}>
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out"
        style={{ width: `${clamped}%`, backgroundColor: color }}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
      />
    </div>
  )
}

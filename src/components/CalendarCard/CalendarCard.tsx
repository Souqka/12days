import { motion } from 'framer-motion'
import { Lock, Check, ChevronRight } from 'lucide-react'
import type { CalendarTask, TaskStatus } from '@/types'
import { CATEGORY_META } from '@/lib/catalog'
import { cn } from '@/lib/utils'
import { StatusBadge } from '@/components/ui/status-badge'

interface CalendarCardProps {
  task: CalendarTask
  status: TaskStatus
  index: number
  onOpen: () => void
}

export function CalendarCard({ task, status, index, onOpen }: CalendarCardProps) {
  const isSpecial = task.type === 'special'
  const meta = isSpecial
    ? CATEGORY_META.special
    : task.category
      ? CATEGORY_META[task.category]
      : CATEGORY_META[task.type]
  const locked = status === 'LOCKED'
  const completed = status === 'COMPLETED'
  const accentColor = meta.color

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      disabled={locked}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.4, ease: 'easeOut' }}
      whileHover={locked ? undefined : { y: -2 }}
      className={cn(
        // Fixed pixel size so every day card is exactly the same dimensions.
        'group relative flex h-72 w-full flex-col overflow-hidden rounded-2xl border bg-cream text-left shadow-card transition-shadow',
        locked && 'border-charcoal/10 bg-charcoal/5',
        !locked && !isSpecial && 'border-charcoal/10 hover:shadow-pop',
      )}
      style={
        isSpecial
          ? { borderColor: accentColor, borderWidth: 2, borderStyle: 'dashed' }
          : locked
            ? undefined
            : { borderTopColor: accentColor, borderTopWidth: 3 }
      }
      aria-label={`${meta.label} ${task.number}${locked ? ' (закрыто)' : ''}`}
    >
      {/* Fixed-height number placeholder (no images) — same for every day */}
      <div className={cn('flex h-40 w-full flex-none items-center justify-center overflow-hidden', locked && 'bg-warm-gray/60')}>
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ backgroundColor: `${accentColor}22` }}
        >
          {locked ? (
            <Lock className="h-8 w-8 text-charcoal/40" />
          ) : (
            <span className="font-display text-5xl leading-none" style={{ color: accentColor }}>
              {String(task.number).padStart(2, '0')}
            </span>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 p-3.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: accentColor }}>
            {meta.label} {String(task.number).padStart(2, '0')}
          </span>
          {completed && <Check className="h-4 w-4 text-olive" />}
        </div>
        <p
          className={cn(
            'line-clamp-2 font-display text-lg leading-snug',
            locked ? 'text-charcoal/50' : 'text-charcoal',
          )}
        >
          {locked ? 'День ' + task.number : task.title}
        </p>
        <div className="mt-auto flex items-center justify-between">
          <StatusBadge status={status} />
          {!locked && <ChevronRight className="h-4 w-4 shrink-0 text-charcoal/40" />}
        </div>
      </div>

      {!locked && status === 'AVAILABLE' && (
        <div
          className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 rounded-full animate-pulse"
          style={{ backgroundColor: accentColor }}
        />
      )}
    </motion.button>
  )
}
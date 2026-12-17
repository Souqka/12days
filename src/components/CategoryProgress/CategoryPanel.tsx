import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, X, ChevronRight, Check } from 'lucide-react'
import type { CalendarTask, CategoryKey, TaskStatus } from '@/types'
import { CATEGORY_META } from '@/lib/catalog'
import { cn } from '@/lib/utils'
import { CategoryIcon } from '@/components/ui/category-icon'
import { StatusBadge } from '@/components/ui/status-badge'

interface CategoryPanelProps {
  category: CategoryKey
  tasks: CalendarTask[]
  statuses: Record<string, TaskStatus>
  onOpenTask: (id: string) => void
  onClose: () => void
}

export function CategoryPanel({ category, tasks, statuses, onOpenTask, onClose }: CategoryPanelProps) {
  const meta = CATEGORY_META[category]

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[60] flex flex-col bg-cream/95 backdrop-blur-sm"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        role="dialog"
        aria-modal="true"
        aria-label={meta.label}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-charcoal/15 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-charcoal/70"
          >
            <ArrowLeft className="h-4 w-4" /> Календарь
          </button>
          <button type="button" onClick={onClose} aria-label="Закрыть" className="p-1">
            <X className="h-5 w-5 text-charcoal/70" />
          </button>
        </div>

        {/* Panel body */}
        <div className="flex-1 overflow-y-auto px-4 pb-10 pt-6 sm:px-8">
          <div className="mx-auto max-w-xl" style={{ borderTopColor: meta.color, borderTopWidth: 3 }}>
            <div className="mb-1 mt-3 flex items-center gap-2">
              <CategoryIcon category={category} className="h-4 w-4" style={{ color: meta.color }} />
              <span className="font-mono text-xs uppercase tracking-widest" style={{ color: meta.color }}>
                {meta.label}
              </span>
            </div>
            <h2 className="font-display text-3xl leading-tight text-burgundy">Дни категории</h2>

            <ul className="mt-6 flex flex-col gap-2.5">
              {tasks.map((task) => {
                const status = statuses[task.id] ?? 'LOCKED'
                const locked = status === 'LOCKED'
                const completed = status === 'COMPLETED'
                const taskColor = task.category ? CATEGORY_META[task.category].color : meta.color

                return (
                  <li key={task.id}>
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => onOpenTask(task.id)}
                      className={cn(
                        'group flex w-full items-center gap-3 rounded-xl border border-charcoal/10 bg-cream p-3 text-left transition-shadow',
                        locked ? 'opacity-60' : 'hover:shadow-pop',
                      )}
                      style={{ borderLeftColor: taskColor, borderLeftWidth: 3 }}
                      aria-label={`${task.title}${locked ? ' (закрыто)' : ''}`}
                    >
                      <span
                        className="grid h-10 w-10 shrink-0 place-items-center rounded-lg font-display text-lg"
                        style={{ backgroundColor: `${taskColor}22`, color: taskColor }}
                      >
                        {String(task.number).padStart(2, '0')}
                      </span>

                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-display text-base leading-snug text-charcoal">{task.title}</span>
                        <span className="mt-0.5 font-mono text-[10px] uppercase tracking-widest" style={{ color: taskColor }}>
                          {CATEGORY_META[task.type].label} {String(task.number).padStart(2, '0')}
                        </span>
                      </span>

                      <span className="flex shrink-0 items-center gap-2">
                        {completed && <Check className="h-4 w-4 text-olive" />}
                        <StatusBadge status={status} />
                        {!locked && <ChevronRight className="h-4 w-4 text-charcoal/40" />}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

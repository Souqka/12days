import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, X, Undo2 } from 'lucide-react'
import type { CalendarTask, TaskStatus } from '@/types'
import { CATEGORY_META } from '@/lib/catalog'
import { ContentRenderer } from '@/components/task/content-renderer'
import { StatusBadge } from '@/components/ui/status-badge'
import { Button } from '@/components/ui/button'

interface TaskDialogProps {
  task: CalendarTask | null
  status: TaskStatus
  durationMs: number
  onComplete: () => void
  onUncomplete: () => void
  onClose: () => void
}

export function TaskDialog({ task, status, durationMs, onComplete, onUncomplete, onClose }: TaskDialogProps) {
  const [confirmUndo, setConfirmUndo] = useState(false)

  useEffect(() => {
    if (!task) return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [task])

  useEffect(() => setConfirmUndo(false), [task])

  if (!task) return null
  const meta = task.category ? CATEGORY_META[task.category] : CATEGORY_META[task.type]
  const completed = status === 'COMPLETED'

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[60] flex flex-col bg-cream/95 backdrop-blur-sm"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: durationMs / 1000, ease: 'easeOut' }}
        role="dialog"
        aria-modal="true"
        aria-label={task.title}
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

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-4 pb-32 pt-6 sm:px-8">
          <div className="mx-auto max-w-xl">
            <div className="mb-4 flex items-center gap-3">
              <span
                className="font-mono text-[11px] uppercase tracking-widest"
                style={{ color: meta.color }}
              >
                {meta.label} {String(task.number).padStart(2, '0')}
              </span>
              <StatusBadge status={status} />
            </div>
            <h2 className="font-display text-3xl leading-tight text-burgundy">{task.title}</h2>
            {task.description && (
              <p className="mt-2 font-mono text-sm uppercase tracking-widest text-charcoal/50">{task.description}</p>
            )}
            <div className="mt-6 border-t border-charcoal/15 pt-6">
              <ContentRenderer
                blocks={task.content}
                label={`${meta.label} ${String(task.number).padStart(2, '0')}`}
              />
            </div>
          </div>
        </div>

        {/* Sticky action bar */}
        <div
          className="absolute inset-x-0 bottom-0 border-t border-charcoal/15 bg-cream/95 p-4 backdrop-blur-sm sm:px-8"
          style={{ borderTopColor: meta.color }}
        >
          <div className="mx-auto flex max-w-xl flex-col gap-2">
            {completed ? (
              confirmUndo ? (
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setConfirmUndo(false)}>
                    Оставить
                  </Button>
                  <Button
                    variant="cream"
                    className="flex-1 text-charcoal"
                    onClick={() => {
                      onUncomplete()
                      setConfirmUndo(false)
                    }}
                  >
                    <Undo2 className="h-4 w-4" /> Отменить выполнение
                  </Button>
                </div>
              ) : (
                <Button variant="outline" className="w-full" onClick={() => setConfirmUndo(true)}>
                  <Check className="h-4 w-4 text-olive" /> Выполнено — нажмите, чтобы отменить
                </Button>
              )
            ) : (
              <motion.div whileTap={{ scale: 0.97 }}>
                <Button className="w-full text-base uppercase tracking-wider" onClick={onComplete}>
                  Выполнить это задание
                </Button>
              </motion.div>
            )}

          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

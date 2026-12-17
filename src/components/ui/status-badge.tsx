import { Lock, Check, BookOpen } from 'lucide-react'
import type { TaskStatus } from '@/types'
import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: TaskStatus
}

/** Small status chip shown on grid cards and inside the dialog footer. */
export function StatusBadge({ status }: StatusBadgeProps) {
  const config: Record<TaskStatus, { label: string; className: string; icon: React.ReactNode }> = {
    LOCKED: { label: 'Закрыто', className: 'text-charcoal/50', icon: <Lock className="h-3 w-3" /> },
    AVAILABLE: { label: 'Доступно', className: 'text-burgundy', icon: <BookOpen className="h-3 w-3" /> },
    OPENED: { label: 'Открыто', className: 'text-charcoal/70', icon: <BookOpen className="h-3 w-3" /> },
    COMPLETED: { label: 'Выполнено', className: 'text-olive', icon: <Check className="h-3 w-3" /> },
  }
  const c = config[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest', c.className)}>
      {c.icon}
      {c.label}
    </span>
  )
}

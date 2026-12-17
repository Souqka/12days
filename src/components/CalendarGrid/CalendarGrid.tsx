import { motion } from 'framer-motion'
import type { CalendarTask, TaskStatus } from '@/types'
import { CalendarCard } from '@/components/CalendarCard/CalendarCard'
import { cn } from '@/lib/utils'

interface CalendarGridProps {
  tasks: CalendarTask[]
  statuses: Record<string, TaskStatus>
  onOpen: (id: string) => void
  className?: string
}

export function CalendarGrid({ tasks, statuses, onOpen, className }: CalendarGridProps) {
  return (
    <div className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4', className)}>
      {tasks.map((task, index) => (
        <motion.div
          key={task.id}
          layout
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.03, duration: 0.4, ease: 'easeOut' }}
        >
          <CalendarCard
            task={task}
            status={statuses[task.id] ?? 'LOCKED'}
            index={index}
            onOpen={() => onOpen(task.id)}
          />
        </motion.div>
      ))}
    </div>
  )
}
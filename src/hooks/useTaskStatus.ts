import { useMemo } from 'react'
import type { AppSettings, CalendarData, TaskStatus } from '@/types'
import { resolveTaskStatus } from '@/features/unlocking/engine'

export function useTaskStatus(
  data: CalendarData,
  settings: AppSettings,
  opened: string[],
  completed: string[],
  now: Date,
  testMode = false,
): Record<string, TaskStatus> {
  return useMemo(() => {
    const map: Record<string, TaskStatus> = {}
    data.tasks.forEach((task, index) => {
      map[task.id] = resolveTaskStatus(task, index, data, settings, opened, completed, now, testMode)
    })
    return map
  }, [data, settings, opened, completed, now, testMode])
}

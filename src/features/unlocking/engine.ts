import type { AppSettings, CalendarData, CalendarTask, TaskStatus } from '@/types'
import { isTimeUnlocked } from './time'

/**
 * Pure resolver: given content + settings + user state, decide every task's status.
 *
 * Sequence rules:
 *  1. Intro is always available once its unlock time passes.
 *  2. A task is time-unlocked only when its own unlockAt has passed.
 *  3. A task is sequence-unlocked when it's the earliest still-blocked task in
 *     reading order AND its time has passed AND all prior regular tasks are open.
 *  4. Special additionally requires all tasks of its requiredCategory to be COMPLETED.
 */
export function resolveTaskStatus(
  task: CalendarTask,
  index: number,
  data: CalendarData,
  settings: AppSettings,
  opened: string[],
  completed: string[],
  now: Date = new Date(),
  testMode = false,
): TaskStatus {
  const isOpened = opened.includes(task.id)
  const isCompleted = completed.includes(task.id)

  if (isCompleted) return 'COMPLETED'
  if (isOpened) return 'OPENED'

  // Author/test mode: unlock everything (bypass date, sequence and Special gates)
  // so every day can be opened and inspected regardless of the schedule.
  if (testMode) return 'AVAILABLE'

  const timeOK = isTimeUnlocked(task, settings, now)

  // Locked if the moment hasn't arrived yet.
  if (!timeOK) return 'LOCKED'

  // Intro & finale respect the sequence, but finale also needs everything before it open.
  const allPriorOpen = data.tasks.every((t, i) => {
    if (i >= index) return true
    return opened.includes(t.id) || completed.includes(t.id)
  })

  // Special gate: every ORDINARY task of its requiredCategory must be completed.
  // The special itself shares category = requiredCategory, so we must exclude
  // other special tasks from the requirement (only 3 regular per category).
  const categoryRequirement = isSpecial(task)
    ? data.tasks
        .filter((t) => t.type === task.requiredCategory)
        .every((t) => completed.includes(t.id))
    : true

  const sequenceOK = settings.opening.allowMultipleAvailable
    ? timeOK
    : allPriorOpen

  const available = sequenceOK && allPriorOpen && categoryRequirement
  return available ? 'AVAILABLE' : 'LOCKED'
}

export function isSpecial(task: CalendarTask): boolean {
  return task.type === 'special'
}

/** The set of tasks currently AVAILABLE at `now` (unlocked but not yet opened). */
export function availableTaskIds(
  data: CalendarData,
  settings: AppSettings,
  opened: string[],
  completed: string[],
  now: Date = new Date(),
  testMode = false,
): string[] {
  return data.tasks
    .map((t, i) => ({ t, i, status: resolveTaskStatus(t, i, data, settings, opened, completed, now, testMode) }))
    .filter((x) => x.status === 'AVAILABLE')
    .map((x) => x.t.id)
}

/** True once a category's regular tasks are all COMPLETED (special becomes available). */
export function isCategoryComplete(
  category: 'date' | 'travel' | 'tasty',
  data: CalendarData,
  completed: string[],
): boolean {
  const tasks = data.tasks.filter((t) => t.category === category)
  return tasks.length > 0 && tasks.every((t) => completed.includes(t.id))
}

import type { AppSettings, CalendarTask } from '@/types'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Resolve a task's unlockAt into a UTC instant, interpreting the wall-clock
 * time in the project timezone. We never trust the browser's local timezone
 * to define the schedule.
 */
export function unlockMoment(task: CalendarTask, settings: AppSettings): Date | null {
  if (!task.unlockAt) return null

  const [datePart, timePart = settings.unlockTime] = task.unlockAt.split('T')
  const [y, m, d] = datePart.split('-').map(Number)
  const [hh, mm] = timePart.split(':').map(Number)

  if ([y, m, d, hh, mm].some((n) => Number.isNaN(n))) return null

  const isoLocal = `${pad(y)}-${pad(m)}-${pad(d)}T${pad(hh)}:${pad(mm)}:00`
  return zonedTimeToUtc(isoLocal, settings.timezone)
}

/** Convert a wall-clock local time (tz-naive) to a UTC Date using IANA tz name. */
export function zonedTimeToUtc(isoLocal: string, timeZone: string): Date | null {
  try {
    const [datePart, timePart] = isoLocal.split('T')
    const [y, m, d] = datePart.split('-').map(Number)
    const [hh, min, ss] = timePart.split(':').map(Number)
    const base = Date.UTC(y, m - 1, d, hh, min, ss)

    // Iterate to converge on the correct offset (handles DST once or twice).
    let utc = base
    for (let i = 0; i < 3; i++) {
      const offset = offsetMs(utc, timeZone)
      const next = base - offset
      if (next === utc) break
      utc = next
    }
    return new Date(utc)
  } catch {
    return null
  }
}

/** UTC offset (ms) of `timeZone` at the instant `utcMs`. */
function offsetMs(utcMs: number, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = dtf.formatToParts(new Date(utcMs))
  const read = (type: string) => parseInt(parts.find((p) => p.type === type)?.value ?? '0', 10)
  const asUtc = Date.UTC(read('year'), read('month') - 1, read('day'), read('hour'), read('minute'), read('second'))
  return asUtc - utcMs
}

/** Has the task's unlock moment arrived? */
export function isTimeUnlocked(task: CalendarTask, settings: AppSettings, now: Date = new Date()): boolean {
  const m = unlockMoment(task, settings)
  return m !== null && now.getTime() >= m.getTime()
}

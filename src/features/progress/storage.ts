import type { ProgressState } from '@/types'

export const STORAGE_VERSION = 1

export const DEFAULT_PROGRESS: ProgressState = {
  version: STORAGE_VERSION,
  openedTasks: [],
  completedTasks: [],
  lastVisitedTask: null,
}

const hasLocalStorage = () => typeof window !== 'undefined' && !!window.localStorage

/** Read and sanitise persisted progress. Any malformed data falls back to defaults. */
export function loadProgress(key: string): ProgressState {
  if (!hasLocalStorage()) return { ...DEFAULT_PROGRESS }

  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return { ...DEFAULT_PROGRESS }
    const parsed = JSON.parse(raw) as Partial<ProgressState>

    // Version mismatch → reset rather than risk undefined indexing.
    if (parsed.version !== STORAGE_VERSION) return { ...DEFAULT_PROGRESS }

    return {
      version: STORAGE_VERSION,
      openedTasks: sanitizeStringArray(parsed.openedTasks),
      completedTasks: sanitizeStringArray(parsed.completedTasks),
      lastVisitedTask: typeof parsed.lastVisitedTask === 'string' ? parsed.lastVisitedTask : null,
    }
  } catch {
    return { ...DEFAULT_PROGRESS }
  }
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((x): x is string => typeof x === 'string')
}

/** Persist immediately. Called after every state change. */
export function saveProgress(key: string, state: ProgressState): void {
  if (!hasLocalStorage()) return
  try {
    window.localStorage.setItem(key, JSON.stringify(state))
  } catch {
    // Storage full / privacy mode — silently ignore; progress is not critical.
  }
}

/** Remove persisted progress. Used by the author reset command. */
export function clearProgress(key: string): void {
  if (!hasLocalStorage()) return
  try {
    window.localStorage.removeItem(key)
  } catch {
    // ignore
  }
}

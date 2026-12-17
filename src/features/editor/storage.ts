import type { CalendarTask, CalendarData } from '@/types'

/**
 * Editor overrides: per-task content edits made in the in-browser editor.
 * Only `content` is editable for now (text + images); the rest of the task
 * metadata stays read-only from calendar.json.
 */
export type EditorContent = {
  version: number
  tasks: Record<string, CalendarTask['content']>
}

export const EDITOR_VERSION = 1

export const EDITOR_STORE_KEY = 'advent-14-days-editor-content'

const hasLocalStorage = () => typeof window !== 'undefined' && !!window.localStorage

/** Empty override map. */
export const DEFAULT_EDITOR: EditorContent = { version: EDITOR_VERSION, tasks: {} }

/** Load saved overrides; malformed data falls back to empty. */
export function loadEditorOverrides(): EditorContent {
  if (!hasLocalStorage()) return { ...DEFAULT_EDITOR }
  try {
    const raw = window.localStorage.getItem(EDITOR_STORE_KEY)
    if (!raw) return { ...DEFAULT_EDITOR }
    const parsed = JSON.parse(raw) as Partial<EditorContent>
    if (parsed.version !== EDITOR_VERSION) return { ...DEFAULT_EDITOR }
    return {
      version: EDITOR_VERSION,
      tasks: parsed.tasks && typeof parsed.tasks === 'object' ? parsed.tasks : {},
    }
  } catch {
    return { ...DEFAULT_EDITOR }
  }
}

/** Persist the current override map. */
export function saveEditorOverrides(content: EditorContent): void {
  if (!hasLocalStorage()) return
  try {
    window.localStorage.setItem(EDITOR_STORE_KEY, JSON.stringify(content))
  } catch {
    // storage full / privacy mode — silently ignore
  }
}

/** Remove all saved overrides (author reset). */
export function clearEditorOverrides(): void {
  if (!hasLocalStorage()) return
  try {
    window.localStorage.removeItem(EDITOR_STORE_KEY)
  } catch {
    // ignore
  }
}

/**
 * Merge base content (from calendar.json) with saved editor overrides so the
 * calendar always renders the user's edits where present. Unknown ids or
 * malformed entries are ignored (fall back to base).
 */
export function applyEditorOverrides(
  data: CalendarData,
  overrides: EditorContent,
): CalendarData {
  if (overrides.tasks && Object.keys(overrides.tasks).length > 0) {
    return {
      ...data,
      tasks: data.tasks.map((task) => {
        const edit = overrides.tasks[task.id]
        if (!edit || !Array.isArray(edit)) return task
        return { ...task, content: edit }
      }),
    }
  }
  return data
}
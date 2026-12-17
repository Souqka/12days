import { useCallback, useMemo, useState } from 'react'
import type { CalendarTask } from '@/types'
import {
  EditorContent,
  DEFAULT_EDITOR,
  loadEditorOverrides,
  saveEditorOverrides,
} from './storage'

/**
 * Editor state for the in-browser content editor.
 * - `open` toggles the editor UI.
 * - `overrides` holds a per-task content map persisted to localStorage.
 * - `saveTaskContent` writes one task's edited content and persists it.
 */
export function useEditor() {
  const [open, setOpen] = useState(false)
  const [overrides, setOverrides] = useState<EditorContent>(() => loadEditorOverrides())

  const hasOverrides = useMemo(() => Object.keys(overrides.tasks).length > 0, [overrides.tasks])

  const toggle = useCallback(() => setOpen((v) => !v), [])

  const saveTaskContent = useCallback((id: string, content: CalendarTask['content']) => {
    setOverrides((prev) => {
      const next: EditorContent = {
        ...prev,
        tasks: { ...prev.tasks, [id]: content },
      }
      saveEditorOverrides(next)
      return next
    })
  }, [])

  const resetOverrides = useCallback(() => {
    const next = { ...DEFAULT_EDITOR }
    saveEditorOverrides(next)
    setOverrides(next)
  }, [])

  return { open, toggle, overrides, hasOverrides, saveTaskContent, resetOverrides }
}
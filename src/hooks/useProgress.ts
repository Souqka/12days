import { useCallback, useEffect, useMemo, useState } from 'react'
import type { AppSettings, ProgressState } from '@/types'
import {
  DEFAULT_PROGRESS,
  loadProgress,
  saveProgress,
  clearProgress,
} from '@/features/progress/storage'

export function useProgress(settings: AppSettings) {
  const key = settings.progress.storeKey
  const [state, setState] = useState<ProgressState>(() => loadProgress(key))

  // Persist immediately on every change.
  useEffect(() => {
    saveProgress(key, state)
  }, [key, state])

  const openTask = useCallback((id: string) => {
    setState((prev) => {
      if (prev.openedTasks.includes(id)) {
        return { ...prev, lastVisitedTask: id }
      }
      return {
        ...prev,
        openedTasks: [...prev.openedTasks, id],
        lastVisitedTask: id,
      }
    })
  }, [])

  const completeTask = useCallback((id: string) => {
    setState((prev) => {
      if (prev.completedTasks.includes(id)) {
        return { ...prev, lastVisitedTask: id }
      }
      return {
        ...prev,
        completedTasks: [...prev.completedTasks, id],
        lastVisitedTask: id,
      }
    })
  }, [])

  const uncompleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      completedTasks: prev.completedTasks.filter((t) => t !== id),
    }))
  }, [])

  const setLastVisited = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, lastVisitedTask: id }))
  }, [])

  const reset = useCallback(() => {
    clearProgress(key)
    setState({ ...DEFAULT_PROGRESS })
  }, [key])

  /** Developer/test helper: mark every task as completed (unlocks Specials). */
  const completeAll = useCallback((ids: string[]) => {
    setState((prev) => ({
      ...prev,
      openedTasks: [...new Set([...prev.openedTasks, ...ids])],
      completedTasks: [...new Set([...prev.completedTasks, ...ids])],
    }))
  }, [])

  /** Developer/test helper: open every task (no completion) so all days are viewable. */
  const openAll = useCallback((ids: string[]) => {
    setState((prev) => ({
      ...prev,
      openedTasks: [...new Set([...prev.openedTasks, ...ids])],
    }))
  }, [])

  return useMemo(
    () => ({ state, openTask, completeTask, uncompleteTask, setLastVisited, reset, completeAll, openAll }),
    [state, openTask, completeTask, uncompleteTask, setLastVisited, reset, completeAll, openAll],
  )
}

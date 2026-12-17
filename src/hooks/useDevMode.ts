import { useCallback, useEffect, useState } from 'react'

const DEV_KEY = 'advent-14-days-dev-mode'

function readStored(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(DEV_KEY) === '1'
  } catch {
    return false
  }
}

function readUrlFlag(): boolean {
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('dev') === '1'
}

/**
 * Hidden author/test mode.
 * - Enabled via `?dev=1` in the URL (one-shot) or via the subtle toggle in the footer.
 * - Persisted in localStorage so it survives reloads.
 * - While enabled, the unlocking engine bypasses the schedule and Special gates.
 */
export function useDevMode() {
  const [enabled, setEnabled] = useState<boolean>(() => readStored() || readUrlFlag())

  useEffect(() => {
    try {
      window.localStorage.setItem(DEV_KEY, enabled ? '1' : '0')
    } catch {
      // ignore
    }
  }, [enabled])

  const toggle = useCallback(() => setEnabled((v) => !v), [])

  return { enabled, toggle }
}

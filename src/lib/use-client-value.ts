'use client'
import { useSyncExternalStore } from 'react'

const noop = () => () => {}

/** true after hydration, false during server render. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false)

/** Reads a sessionStorage value without an effect. */
export function useSessionValue(key: string): string {
  return useSyncExternalStore(
    (cb) => { window.addEventListener('tz-session', cb); return () => window.removeEventListener('tz-session', cb) },
    () => { try { return sessionStorage.getItem(key) || '' } catch { return '' } },
    () => '',
  )
}

export function setSessionValue(key: string, value: string) {
  try { sessionStorage.setItem(key, value) } catch { /* private mode */ }
  window.dispatchEvent(new Event('tz-session'))
}

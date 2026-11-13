import { useSyncExternalStore } from 'react'
import { load, save } from './storage'

// tiny shared state saved in localStorage: every component using it stays in sync
export function createStore<T>(key: string, fallback: T) {
  let value = load<T>(key, fallback)
  const listeners = new Set<() => void>()

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  const set = (next: T | ((prev: T) => T)) => {
    value = typeof next === 'function' ? (next as (prev: T) => T)(value) : next
    save(key, value)
    listeners.forEach((l) => l())
  }

  const use = () => useSyncExternalStore(subscribe, () => value)

  return { use, set, get: () => value }
}

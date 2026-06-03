import type { SavedSession, Filter, TierLabel } from '../types'

const KEY = 'eurovision-tierlist'

export function loadSession(): SavedSession | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as SavedSession
    if (parsed.version !== 1) return null
    return parsed
  } catch {
    return null
  }
}

export function saveSession(filter: Filter, tiers: Record<string, TierLabel | 'pool'>) {
  const session: SavedSession = { version: 1, filter, tiers }
  localStorage.setItem(KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(KEY)
}

export function filtersMatch(a: Filter, b: Filter): boolean {
  return a.mode === b.mode && String(a.value) === String(b.value)
}

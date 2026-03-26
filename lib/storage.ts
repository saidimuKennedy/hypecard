import type { CanvasState } from './types'

const KEY = 'hypecard_layout'

export function saveLayout(state: CanvasState) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
  } catch (e) {
    // Base64 images can exceed localStorage quota depending on browser limits.
    throw e
  }
}

export function loadLayout(): CanvasState | null {
  if (typeof window === 'undefined') return null
  const raw = window.localStorage.getItem(KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as CanvasState
  } catch {
    return null
  }
}

export function clearLayout() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(KEY)
}


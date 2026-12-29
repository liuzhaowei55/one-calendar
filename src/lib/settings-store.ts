const listeners = new Set<() => void>()

export type WeekStart = 0 | 1

export interface CalendarSettings {
  weekStart: WeekStart
}

let settings: CalendarSettings = { weekStart: 0 }
let loaded = false
let loadPromise: Promise<void> | null = null

function emit() {
  for (const listener of listeners) listener()
}

function setSettings(next: CalendarSettings) {
  settings = next
  emit()
}

function normalizeWeekStart(value: unknown): WeekStart {
  return value === 1 ? 1 : 0
}

async function loadSettings() {
  try {
    const response = await fetch("/api/settings")
    if (!response.ok) {
      throw new Error(`Failed to load settings: ${response.status}`)
    }
    const data = (await response.json()) as { weekStart?: unknown }
    setSettings({ weekStart: normalizeWeekStart(data.weekStart) })
  } catch (error) {
    console.error(error)
  } finally {
    loaded = true
    loadPromise = null
  }
}

export function ensureSettingsLoaded() {
  if (loaded || loadPromise) return
  loadPromise = loadSettings()
}

export function subscribeSettings(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getSettingsSnapshot() {
  return settings
}

export async function updateWeekStart(weekStart: WeekStart) {
  const previous = settings
  setSettings({ weekStart })

  try {
    const response = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekStart }),
    })
    if (!response.ok) {
      throw new Error(`Failed to update settings: ${response.status}`)
    }
    const data = (await response.json()) as { weekStart?: unknown }
    setSettings({ weekStart: normalizeWeekStart(data.weekStart) })
  } catch (error) {
    setSettings(previous)
    throw error
  }
}

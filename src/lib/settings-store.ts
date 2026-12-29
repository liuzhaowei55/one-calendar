const listeners = new Set<() => void>()

export type WeekStart = 0 | 1

export interface CalendarSettings {
  weekStart: WeekStart
  showHolidays: boolean
}

interface SettingsState {
  settings: CalendarSettings
  loaded: boolean
}

let state: SettingsState = {
  settings: { weekStart: 0, showHolidays: true },
  loaded: false,
}
let loadPromise: Promise<void> | null = null

function emit() {
  for (const listener of listeners) listener()
}

function setSettings(next: CalendarSettings) {
  state = { ...state, settings: next }
  emit()
}

function normalizeWeekStart(value: unknown): WeekStart {
  return value === 1 ? 1 : 0
}

function normalizeShowHolidays(value: unknown): boolean {
  return value !== false
}

function normalizeSettings(data: {
  weekStart?: unknown
  showHolidays?: unknown
}): CalendarSettings {
  return {
    weekStart: normalizeWeekStart(data.weekStart),
    showHolidays: normalizeShowHolidays(data.showHolidays),
  }
}

async function loadSettings() {
  try {
    const response = await fetch("/api/settings")
    if (!response.ok) {
      throw new Error(`Failed to load settings: ${response.status}`)
    }
    const data = (await response.json()) as {
      weekStart?: unknown
      showHolidays?: unknown
    }
    setSettings(normalizeSettings(data))
  } catch (error) {
    console.error(error)
  } finally {
    state = { ...state, loaded: true }
    loadPromise = null
    emit()
  }
}

export function ensureSettingsLoaded() {
  if (state.loaded || loadPromise) return
  loadPromise = loadSettings()
}

export function subscribeSettings(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getSettingsSnapshot() {
  return state
}

async function updateSettings(
  patch: Partial<CalendarSettings>,
  optimistic: Partial<CalendarSettings>
) {
  const previous = state.settings
  setSettings({ ...previous, ...optimistic })

  try {
    const response = await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    })
    if (!response.ok) {
      throw new Error(`Failed to update settings: ${response.status}`)
    }
    const data = (await response.json()) as {
      weekStart?: unknown
      showHolidays?: unknown
    }
    setSettings(normalizeSettings(data))
  } catch (error) {
    setSettings(previous)
    throw error
  }
}

export function updateWeekStart(weekStart: WeekStart) {
  return updateSettings({ weekStart }, { weekStart })
}

export function updateShowHolidays(showHolidays: boolean) {
  return updateSettings({ showHolidays }, { showHolidays })
}

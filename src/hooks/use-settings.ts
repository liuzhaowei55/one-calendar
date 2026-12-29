import { useEffect, useSyncExternalStore } from "react"
import {
  ensureSettingsLoaded,
  getSettingsSnapshot,
  subscribeSettings,
} from "@/lib/settings-store"

export function useSettings() {
  const settings = useSyncExternalStore(
    subscribeSettings,
    getSettingsSnapshot,
    getSettingsSnapshot
  )

  useEffect(() => {
    ensureSettingsLoaded()
  }, [])

  return settings
}

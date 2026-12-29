import { useEffect, useSyncExternalStore } from "react"
import {
  ensureFavoritesLoaded,
  getFavoritesSnapshot,
  subscribeFavorites,
} from "@/lib/favorites-store"

export function useFavorites() {
  const favorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getFavoritesSnapshot
  )

  useEffect(() => {
    ensureFavoritesLoaded()
  }, [])

  return favorites
}

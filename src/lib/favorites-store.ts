const listeners = new Set<() => void>()

let favorites: ReadonlySet<string> = new Set()
let loaded = false
let loadPromise: Promise<void> | null = null

function emit() {
  for (const listener of listeners) listener()
}

function setFavorites(next: ReadonlySet<string>) {
  favorites = next
  emit()
}

async function loadFavorites() {
  try {
    const response = await fetch("/api/favorites")
    if (!response.ok) {
      throw new Error(`Failed to load favorites: ${response.status}`)
    }
    const data = (await response.json()) as { dates?: string[] }
    setFavorites(new Set(data.dates ?? []))
    loaded = true
  } catch (error) {
    console.error(error)
  } finally {
    loadPromise = null
  }
}

export function ensureFavoritesLoaded() {
  if (loaded || loadPromise) return
  loadPromise = loadFavorites()
}

export function subscribeFavorites(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getFavoritesSnapshot() {
  return favorites
}

export function isFavoriteDate(date: string) {
  return favorites.has(date)
}

export async function toggleFavorite(date: string, favorited: boolean) {
  const previous = favorites
  const next = new Set(favorites)
  if (favorited) next.add(date)
  else next.delete(date)
  setFavorites(next)

  try {
    const response = await fetch(`/api/favorites/${date}`, {
      method: favorited ? "PUT" : "DELETE",
    })
    if (!response.ok) {
      throw new Error(`Failed to update favorite: ${response.status}`)
    }
  } catch (error) {
    setFavorites(previous)
    throw error
  }
}

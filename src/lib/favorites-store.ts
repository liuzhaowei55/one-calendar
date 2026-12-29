const listeners = new Set<() => void>()

type FavoriteNotes = ReadonlyMap<string, string>

interface FavoriteItem {
  date: string
  note?: string
}

let favorites: FavoriteNotes = new Map()
let loaded = false
let loadPromise: Promise<void> | null = null

function emit() {
  for (const listener of listeners) listener()
}

function setFavorites(next: FavoriteNotes) {
  favorites = next
  emit()
}

async function loadFavorites() {
  try {
    const response = await fetch("/api/favorites")
    if (!response.ok) {
      throw new Error(`Failed to load favorites: ${response.status}`)
    }
    const data = (await response.json()) as { items?: FavoriteItem[] }
    loaded = true
    setFavorites(
      new Map((data.items ?? []).map((item) => [item.date, item.note ?? ""]))
    )
  } catch (error) {
    console.error(error)
    loaded = true
    setFavorites(new Map())
  } finally {
    loadPromise = null
  }
}

export function isFavoritesLoaded() {
  return loaded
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

export async function toggleFavorite(
  date: string,
  favorited: boolean,
  note = ""
) {
  const previous = favorites
  const next = new Map(favorites)
  if (favorited) next.set(date, note)
  else next.delete(date)
  setFavorites(next)

  try {
    const response = await fetch(`/api/favorites/${date}`, {
      method: favorited ? "PUT" : "DELETE",
      headers: favorited ? { "Content-Type": "application/json" } : undefined,
      body: favorited ? JSON.stringify({ note }) : undefined,
    })
    if (!response.ok) {
      throw new Error(`Failed to update favorite: ${response.status}`)
    }
  } catch (error) {
    setFavorites(previous)
    throw error
  }
}

export async function updateFavoriteNote(date: string, note: string) {
  const previous = favorites
  if (!previous.has(date)) return
  const next = new Map(previous)
  next.set(date, note)
  setFavorites(next)

  try {
    const response = await fetch(`/api/favorites/${date}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    })
    if (!response.ok) {
      throw new Error(`Failed to update favorite note: ${response.status}`)
    }
  } catch (error) {
    setFavorites(previous)
    throw error
  }
}

import { mkdirSync } from "node:fs"
import path from "node:path"
import Database from "better-sqlite3"
import { asc, eq } from "drizzle-orm"
import { drizzle } from "drizzle-orm/better-sqlite3"
import { migrate } from "drizzle-orm/better-sqlite3/migrator"
import { favorites, settings } from "./schema"

const dataDir = path.resolve(process.cwd(), "data")
const dbPath = path.join(dataDir, "one-calendar.db")

function createDatabase() {
  mkdirSync(dataDir, { recursive: true })
  const sqlite = new Database(dbPath)
  sqlite.pragma("journal_mode = WAL")
  const database = drizzle(sqlite)
  migrate(database, {
    migrationsFolder: path.resolve(process.cwd(), "drizzle"),
  })
  return database
}

type CalendarDatabase = ReturnType<typeof createDatabase>

const globalForDb = globalThis as unknown as {
  oneCalendarDb?: CalendarDatabase
}

export const db = globalForDb.oneCalendarDb ?? createDatabase()

if (process.env.NODE_ENV !== "production") {
  globalForDb.oneCalendarDb = db
}

export interface FavoriteRecord {
  date: string
  note: string
}

export function listFavorites(): FavoriteRecord[] {
  return db
    .select({ date: favorites.date, note: favorites.note })
    .from(favorites)
    .orderBy(asc(favorites.date))
    .all()
}

export function getFavorite(date: string) {
  return db
    .select({ date: favorites.date, note: favorites.note })
    .from(favorites)
    .where(eq(favorites.date, date))
    .get()
}

export function addFavorite(date: string, note?: string) {
  if (note === undefined) {
    db.insert(favorites).values({ date }).onConflictDoNothing().run()
    return
  }
  db.insert(favorites)
    .values({ date, note })
    .onConflictDoUpdate({ target: favorites.date, set: { note } })
    .run()
}

export function updateFavoriteNote(date: string, note: string) {
  const result = db
    .update(favorites)
    .set({ note })
    .where(eq(favorites.date, date))
    .run()
  return result.changes > 0
}

export function removeFavorite(date: string) {
  db.delete(favorites).where(eq(favorites.date, date)).run()
}

// Placeholder until the account system is introduced.
const CURRENT_USER_ID = "local"

export interface SettingsRecord {
  weekStart: 0 | 1
}

export function getSettings(userId: string = CURRENT_USER_ID): SettingsRecord {
  const row = db
    .select({ weekStart: settings.weekStart })
    .from(settings)
    .where(eq(settings.userId, userId))
    .get()
  return { weekStart: row?.weekStart === 1 ? 1 : 0 }
}

export function updateSettings(
  input: SettingsRecord,
  userId: string = CURRENT_USER_ID
): SettingsRecord {
  db.insert(settings)
    .values({ userId, weekStart: input.weekStart })
    .onConflictDoUpdate({
      target: settings.userId,
      set: { weekStart: input.weekStart },
    })
    .run()
  return getSettings(userId)
}

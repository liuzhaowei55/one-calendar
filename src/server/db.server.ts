import { mkdirSync } from "node:fs"
import path from "node:path"
import Database from "better-sqlite3"
import { asc, eq } from "drizzle-orm"
import { drizzle } from "drizzle-orm/better-sqlite3"
import { migrate } from "drizzle-orm/better-sqlite3/migrator"
import { favorites } from "./schema"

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

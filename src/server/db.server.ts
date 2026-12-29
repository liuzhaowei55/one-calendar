import { mkdirSync } from "node:fs"
import path from "node:path"
import Database from "better-sqlite3"

const dataDir = path.resolve(process.cwd(), "data")
const dbPath = path.join(dataDir, "one-calendar.db")

function createDatabase() {
  mkdirSync(dataDir, { recursive: true })
  const database = new Database(dbPath)
  database.pragma("journal_mode = WAL")
  database.exec(`
    CREATE TABLE IF NOT EXISTS favorites (
      date TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    )
  `)
  return database
}

const globalForDb = globalThis as unknown as {
  oneCalendarDb?: Database.Database
}

export const db = globalForDb.oneCalendarDb ?? createDatabase()

if (process.env.NODE_ENV !== "production") {
  globalForDb.oneCalendarDb = db
}

export function listFavoriteDates() {
  const rows = db.prepare("SELECT date FROM favorites ORDER BY date").all() as {
    date: string
  }[]
  return rows.map((row) => row.date)
}

export function addFavorite(date: string) {
  db.prepare("INSERT OR IGNORE INTO favorites (date) VALUES (?)").run(date)
}

export function removeFavorite(date: string) {
  db.prepare("DELETE FROM favorites WHERE date = ?").run(date)
}

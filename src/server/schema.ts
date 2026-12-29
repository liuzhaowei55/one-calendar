import { sql } from "drizzle-orm"
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core"

export const favorites = sqliteTable("favorites", {
  date: text("date").primaryKey(),
  note: text("note").notNull().default(""),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
})

export type Favorite = typeof favorites.$inferSelect

export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey(),
  userId: text("user_id").notNull().default("local").unique(),
  weekStart: integer("week_start").notNull().default(0),
  showHolidays: integer("show_holidays").notNull().default(1),
})

export type Settings = typeof settings.$inferSelect

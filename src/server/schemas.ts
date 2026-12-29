import { z } from "zod"
import { parseDateValue } from "@/lib/date"

export const MAX_NOTE_LENGTH = 200

export const dateParamSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date, expected YYYY-MM-DD")
  .refine(
    (value) => parseDateValue(value) !== null,
    "Invalid date, expected YYYY-MM-DD"
  )

export const noteSchema = z
  .string()
  .trim()
  .max(MAX_NOTE_LENGTH, `Note must be at most ${MAX_NOTE_LENGTH} characters`)

export const favoritePutSchema = z.object({
  note: noteSchema.optional(),
})

export const favoritePatchSchema = z.object({
  note: noteSchema,
})

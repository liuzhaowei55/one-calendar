import { createFileRoute } from "@tanstack/react-router"
import {
  addFavorite,
  getFavorite,
  removeFavorite,
  updateFavoriteNote,
} from "@/server/db.server"
import {
  dateParamSchema,
  favoritePatchSchema,
  favoritePutSchema,
} from "@/server/schemas"

async function readJson(request: Request) {
  try {
    return (await request.json()) as unknown
  } catch {
    return {}
  }
}

export const Route = createFileRoute("/api/favorites/$date")({
  server: {
    handlers: {
      PUT: async ({ request, params }) => {
        const date = dateParamSchema.safeParse(params.date)
        if (!date.success) {
          return Response.json(
            { error: date.error.issues[0]?.message ?? "Invalid date" },
            { status: 400 }
          )
        }
        const parsed = favoritePutSchema.safeParse(await readJson(request))
        if (!parsed.success) {
          return Response.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid body" },
            { status: 400 }
          )
        }
        addFavorite(date.data, parsed.data.note)
        return Response.json({
          date: date.data,
          favorited: true,
          note: getFavorite(date.data)?.note ?? "",
        })
      },
      PATCH: async ({ request, params }) => {
        const date = dateParamSchema.safeParse(params.date)
        if (!date.success) {
          return Response.json(
            { error: date.error.issues[0]?.message ?? "Invalid date" },
            { status: 400 }
          )
        }
        const parsed = favoritePatchSchema.safeParse(await readJson(request))
        if (!parsed.success) {
          return Response.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid body" },
            { status: 400 }
          )
        }
        const updated = updateFavoriteNote(date.data, parsed.data.note)
        if (!updated) {
          return Response.json({ error: "Favorite not found" }, { status: 404 })
        }
        return Response.json({
          date: date.data,
          favorited: true,
          note: parsed.data.note,
        })
      },
      DELETE: async ({ params }) => {
        const date = dateParamSchema.safeParse(params.date)
        if (!date.success) {
          return Response.json(
            { error: date.error.issues[0]?.message ?? "Invalid date" },
            { status: 400 }
          )
        }
        removeFavorite(date.data)
        return Response.json({ date: date.data, favorited: false })
      },
    },
  },
})

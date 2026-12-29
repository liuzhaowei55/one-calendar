import { createFileRoute } from "@tanstack/react-router"
import { parseDateValue } from "@/lib/date"
import { addFavorite, removeFavorite } from "@/server/db.server"

export const Route = createFileRoute("/api/favorites/$date")({
  server: {
    handlers: {
      PUT: async ({ params }) => {
        const { date } = params
        if (!parseDateValue(date)) {
          return Response.json(
            { error: "Invalid date, expected YYYY-MM-DD" },
            { status: 400 }
          )
        }
        addFavorite(date)
        return Response.json({ date, favorited: true })
      },
      DELETE: async ({ params }) => {
        const { date } = params
        if (!parseDateValue(date)) {
          return Response.json(
            { error: "Invalid date, expected YYYY-MM-DD" },
            { status: 400 }
          )
        }
        removeFavorite(date)
        return Response.json({ date, favorited: false })
      },
    },
  },
})

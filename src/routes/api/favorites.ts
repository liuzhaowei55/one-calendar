import { createFileRoute } from "@tanstack/react-router"
import { listFavoriteDates } from "@/server/db.server"

export const Route = createFileRoute("/api/favorites")({
  server: {
    handlers: {
      GET: async () => {
        return Response.json({ dates: listFavoriteDates() })
      },
    },
  },
})

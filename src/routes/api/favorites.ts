import { createFileRoute } from "@tanstack/react-router"
import { listFavorites } from "@/server/db.server"

export const Route = createFileRoute("/api/favorites")({
  server: {
    handlers: {
      GET: async () => {
        return Response.json({ items: listFavorites() })
      },
    },
  },
})

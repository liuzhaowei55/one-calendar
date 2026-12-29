import { createFileRoute } from "@tanstack/react-router"
import { getSettings, updateSettings } from "@/server/db.server"
import { settingsPatchSchema } from "@/server/schemas"

async function readJson(request: Request) {
  try {
    return (await request.json()) as unknown
  } catch {
    return {}
  }
}

export const Route = createFileRoute("/api/settings")({
  server: {
    handlers: {
      GET: async () => {
        return Response.json(getSettings())
      },
      PATCH: async ({ request }) => {
        const parsed = settingsPatchSchema.safeParse(await readJson(request))
        if (!parsed.success) {
          return Response.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid body" },
            { status: 400 }
          )
        }
        return Response.json(updateSettings(parsed.data))
      },
    },
  },
})

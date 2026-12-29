import { createFileRoute } from "@tanstack/react-router"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/react/daygrid"
import zhCnLocale from "@fullcalendar/react/locales/zh-cn"
import classicThemePlugin from "@fullcalendar/react/themes/classic"

import "@fullcalendar/react/skeleton.css"
import "@fullcalendar/react/themes/classic/theme.css"
import "@fullcalendar/react/themes/classic/palette.css"

export const Route = createFileRoute("/")({ component: HomePage })

function HomePage() {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          One Calendar
        </h1>
        <p className="text-sm text-muted-foreground">月视图</p>
      </header>
      <div className="min-w-0 rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
        <FullCalendar
          plugins={[dayGridPlugin, classicThemePlugin]}
          initialView="dayGridMonth"
          locale={zhCnLocale}
          height="auto"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth",
          }}
        />
      </div>
    </div>
  )
}

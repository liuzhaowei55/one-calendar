import { createFileRoute, useNavigate } from "@tanstack/react-router"
import FullCalendar, {
  type DateClickInfo,
  type DayCellInfo,
  useCalendarController,
} from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/react/daygrid"
import interactionPlugin from "@fullcalendar/react/interaction"
import zhCnLocale from "@fullcalendar/react/locales/zh-cn"
import classicThemePlugin from "@fullcalendar/react/themes/classic"
import { CalendarToolbar } from "@/components/calendar-toolbar"
import { formatDateValue } from "@/lib/date"
import { getLunarLabel } from "@/lib/lunar"

import "@fullcalendar/react/skeleton.css"
import "@fullcalendar/react/themes/classic/theme.css"
import "@fullcalendar/react/themes/classic/palette.css"

export const Route = createFileRoute("/")({ component: HomePage })

function renderDayCellTop({ date, text }: DayCellInfo) {
  const lunar = getLunarLabel(date)
  return (
    <div className="flex w-full items-baseline justify-between gap-1">
      <span>{text}</span>
      <span
        className={
          lunar.highlight
            ? "text-xs text-primary"
            : "text-xs text-muted-foreground"
        }
      >
        {lunar.text}
      </span>
    </div>
  )
}

function HomePage() {
  const navigate = useNavigate()
  const controller = useCalendarController()

  function handleDateClick(info: DateClickInfo) {
    navigate({
      to: "/day/$date",
      params: { date: formatDateValue(info.date) },
    })
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          One Calendar
        </h1>
        <p className="text-sm text-muted-foreground">月视图</p>
      </header>
      <div className="min-w-0 rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
        <CalendarToolbar controller={controller} />
        <FullCalendar
          controller={controller}
          plugins={[dayGridPlugin, interactionPlugin, classicThemePlugin]}
          initialView="dayGridMonth"
          locale={zhCnLocale}
          height="auto"
          headerToolbar={false}
          dayCellTopContent={renderDayCellTop}
          dayCellClass="cursor-pointer"
          dateClick={handleDateClick}
        />
      </div>
    </div>
  )
}

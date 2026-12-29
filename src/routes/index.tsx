import { createFileRoute } from "@tanstack/react-router"
import FullCalendar, { type DayCellInfo } from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/react/daygrid"
import zhCnLocale from "@fullcalendar/react/locales/zh-cn"
import classicThemePlugin from "@fullcalendar/react/themes/classic"
import { Solar } from "lunar-typescript"

import "@fullcalendar/react/skeleton.css"
import "@fullcalendar/react/themes/classic/theme.css"
import "@fullcalendar/react/themes/classic/palette.css"

export const Route = createFileRoute("/")({ component: HomePage })

function getLunarLabel(date: DayCellInfo["date"]) {
  const solar = Solar.fromDate(date)
  const lunar = solar.getLunar()
  const festival = lunar.getFestivals()[0] ?? solar.getFestivals()[0]
  const jieQi = lunar.getJieQi()

  if (festival) return { text: festival, highlight: true }
  if (jieQi) return { text: jieQi, highlight: true }
  if (lunar.getDay() === 1) {
    return { text: `${lunar.getMonthInChinese()}月`, highlight: false }
  }
  return { text: lunar.getDayInChinese(), highlight: false }
}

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
          dayCellTopContent={renderDayCellTop}
        />
      </div>
    </div>
  )
}

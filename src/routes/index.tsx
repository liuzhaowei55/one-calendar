import { useState } from "react"
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router"
import { isWeekend } from "date-fns"
import FullCalendar, {
  type DateClickInfo,
  type DatesSetInfo,
  type DayCellInfo,
  useCalendarController,
} from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/react/daygrid"
import interactionPlugin from "@fullcalendar/react/interaction"
import zhCnLocale from "@fullcalendar/react/locales/zh-cn"
import classicThemePlugin from "@fullcalendar/react/themes/classic"
import { CalendarToolbar } from "@/components/calendar-toolbar"
import { SettingsDialog } from "@/components/settings-dialog"
import { buttonVariants } from "@/components/ui/button"
import { useFavorites } from "@/hooks/use-favorites"
import { useSettings } from "@/hooks/use-settings"
import { formatDateValue, formatMonthValue, parseMonthValue } from "@/lib/date"
import { isFavoriteDate } from "@/lib/favorites-store"
import { getLunarLabel } from "@/lib/lunar"
import { Star } from "lucide-react"

import "@fullcalendar/react/skeleton.css"
import "@fullcalendar/react/themes/classic/theme.css"
import "@fullcalendar/react/themes/classic/palette.css"

type HomeSearch = { month?: string }

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): HomeSearch => {
    const month = typeof search.month === "string" ? search.month : undefined
    return { month: parseMonthValue(month) ? month : undefined }
  },
  component: HomePage,
})

function renderDayCellTop({ date, text }: DayCellInfo) {
  const lunar = getLunarLabel(date)
  const favorite = isFavoriteDate(formatDateValue(date))
  return (
    <div className="flex w-full items-baseline justify-between gap-1">
      <span className="flex items-center gap-1">
        {favorite && (
          <Star
            aria-label="已收藏"
            className="size-3 fill-amber-400 text-amber-400"
          />
        )}
        <span>{text}</span>
      </span>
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
  const favorites = useFavorites()
  const { weekStart } = useSettings()
  const { month } = Route.useSearch()
  const [initialDate] = useState(() => parseMonthValue(month) ?? undefined)

  function handleDateClick(info: DateClickInfo) {
    const anchor = controller.view?.currentStart ?? info.date
    navigate({
      to: "/day/$date",
      params: { date: formatDateValue(info.date) },
      search: { month: formatMonthValue(anchor) },
    })
  }

  function handleDatesSet(info: DatesSetInfo) {
    const visibleMonth = formatMonthValue(info.view.currentStart)
    if (visibleMonth !== month) {
      navigate({ to: "/", search: { month: visibleMonth }, replace: true })
    }
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="flex items-center gap-2 font-heading text-2xl font-semibold tracking-tight">
            <img
              src="/logo-mark.png"
              alt=""
              width={32}
              height={32}
              className="size-8 shrink-0"
            />
            One Calendar
          </h1>
          <p className="text-sm text-muted-foreground">月视图</p>
        </div>
        <div className="flex items-center gap-2">
          <SettingsDialog />
          <Link
            to="/favorites"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <Star className="fill-amber-400 text-amber-400" />
            收藏日期
            {favorites.size > 0 && (
              <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground">
                {favorites.size}
              </span>
            )}
          </Link>
        </div>
      </header>
      <div className="min-w-0 rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
        <CalendarToolbar controller={controller} />
        <FullCalendar
          controller={controller}
          plugins={[dayGridPlugin, interactionPlugin, classicThemePlugin]}
          initialView="dayGridMonth"
          initialDate={initialDate}
          locale={zhCnLocale}
          firstDay={weekStart}
          height="auto"
          headerToolbar={false}
          dayCellTopContent={renderDayCellTop}
          dayCellClass={({ date }) => {
            const classes = ["cursor-pointer"]
            if (isWeekend(date)) classes.push("is-weekend")
            if (favorites.has(formatDateValue(date)))
              classes.push("is-favorite")
            return classes.join(" ")
          }}
          dayHeaderClass={({ date }) => (isWeekend(date) ? "is-weekend" : "")}
          dateClick={handleDateClick}
          datesSet={handleDatesSet}
        />
      </div>
    </div>
  )
}

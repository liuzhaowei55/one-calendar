import { useState } from "react"
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router"
import { getDate, isWeekend } from "date-fns"
import FullCalendar, {
  type DateClickInfo,
  type DatesSetInfo,
  type DayCellInfo,
  type EventClickInfo,
  useCalendarController,
} from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/react/daygrid"
import interactionPlugin from "@fullcalendar/react/interaction"
import zhCnLocale from "@fullcalendar/react/locales/zh-cn"
import classicThemePlugin from "@fullcalendar/react/themes/classic"
import { CalendarCard } from "@/components/calendar-card"
import { CalendarToolbar } from "@/components/calendar-toolbar"
import { SettingsDialog } from "@/components/settings-dialog"
import { buttonVariants } from "@/components/ui/button"
import { useFavorites } from "@/hooks/use-favorites"
import { useSettings } from "@/hooks/use-settings"
import { formatDateValue, formatMonthValue, parseMonthValue } from "@/lib/date"
import { isFavoriteDate } from "@/lib/favorites-store"
import { calendarEvents } from "@/lib/holidays"
import { getLunarLabel } from "@/lib/lunar"
import { Star } from "lucide-react"

type HomeSearch = { month?: string }

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): HomeSearch => {
    const month = typeof search.month === "string" ? search.month : undefined
    return { month: parseMonthValue(month) ? month : undefined }
  },
  component: HomePage,
})

function renderDayCellTop({ date }: DayCellInfo) {
  const lunar = getLunarLabel(date)
  const favorite = isFavoriteDate(formatDateValue(date))
  return (
    <div className="flex w-full min-w-0 flex-col items-start gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-1">
      <span className="flex min-w-0 items-center gap-1">
        {favorite && (
          <Star
            aria-label="已收藏"
            className="size-3 shrink-0 fill-amber-400 text-amber-400"
          />
        )}
        <span className="text-xs leading-tight sm:text-base">
          {getDate(date)}
          <span className="max-sm:hidden">日</span>
        </span>
      </span>
      <span
        className={
          lunar.highlight
            ? "block max-w-full truncate text-[10px] leading-tight text-primary sm:text-xs"
            : "block max-w-full truncate text-[10px] leading-tight text-muted-foreground sm:text-xs"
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
  const { weekStart, showHolidays, loaded: settingsLoaded } = useSettings()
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

  function handleEventClick(info: EventClickInfo) {
    const cellDate = info.el.closest<HTMLElement>("[data-date]")?.dataset.date
    const targetDate =
      cellDate ??
      (info.event.start ? formatDateValue(info.event.start) : undefined)
    if (!targetDate) return

    const anchor =
      controller.view?.currentStart ?? info.event.start ?? new Date(targetDate)
    navigate({
      to: "/day/$date",
      params: { date: targetDate },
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
    <div className="mx-auto flex h-svh w-full max-w-6xl flex-col gap-3 overflow-hidden p-3 sm:gap-4 sm:p-6">
      <header className="flex shrink-0 flex-wrap items-end justify-between gap-3">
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
      <CalendarCard>
        <CalendarToolbar controller={controller} />
        <div className="min-h-0 flex-1">
          <FullCalendar
            controller={controller}
            plugins={[dayGridPlugin, interactionPlugin, classicThemePlugin]}
            initialView="dayGridMonth"
            initialDate={initialDate}
            locale={zhCnLocale}
            firstDay={weekStart}
            height="100%"
            headerToolbar={false}
            events={settingsLoaded && showHolidays ? calendarEvents : []}
            dayCellTopContent={renderDayCellTop}
            dayCellClass={({ date }) => {
              const classes = ["calendar-day-cell", "cursor-pointer"]
              if (isWeekend(date)) classes.push("is-weekend")
              if (favorites.has(formatDateValue(date)))
                classes.push("is-favorite")
              return classes.join(" ")
            }}
            dayHeaderClass={({ date }) => (isWeekend(date) ? "is-weekend" : "")}
            dateClick={handleDateClick}
            eventClick={handleEventClick}
            datesSet={handleDatesSet}
          />
        </div>
      </CalendarCard>
    </div>
  )
}

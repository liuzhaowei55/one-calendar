import { useState } from "react"
import { Link, createFileRoute, notFound } from "@tanstack/react-router"
import FullCalendar from "@fullcalendar/react"
import zhCnLocale from "@fullcalendar/react/locales/zh-cn"
import classicThemePlugin from "@fullcalendar/react/themes/classic"
import timeGridPlugin from "@fullcalendar/react/timegrid"
import { Star } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { useFavorites } from "@/hooks/use-favorites"
import {
  formatDateValue,
  formatMonthValue,
  parseDateValue,
  parseMonthValue,
} from "@/lib/date"
import { toggleFavorite } from "@/lib/favorites-store"
import { getLunarLabel } from "@/lib/lunar"

import "@fullcalendar/react/skeleton.css"
import "@fullcalendar/react/themes/classic/theme.css"
import "@fullcalendar/react/themes/classic/palette.css"

type DaySearch = { month?: string }

export const Route = createFileRoute("/day/$date")({
  validateSearch: (search: Record<string, unknown>): DaySearch => {
    const month = typeof search.month === "string" ? search.month : undefined
    return { month: parseMonthValue(month) ? month : undefined }
  },
  component: DayPage,
})

function DayPage() {
  const { date: dateParam } = Route.useParams()
  const { month } = Route.useSearch()
  const favorites = useFavorites()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const date = parseDateValue(dateParam)
  if (!date) throw notFound()

  const dateKey = formatDateValue(date)
  const isFavorite = favorites.has(dateKey)
  const backMonth = month ?? formatMonthValue(date)
  const lunar = getLunarLabel(date)
  const formatted = new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "full",
  }).format(date)

  async function handleToggleFavorite() {
    setPending(true)
    setError(null)
    try {
      await toggleFavorite(dateKey, !isFavorite)
    } catch {
      setError("操作失败，请重试")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-6xl flex-col gap-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            {formatted}
          </h1>
          <p className="text-sm text-muted-foreground">{lunar.text} · 日视图</p>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={isFavorite ? "default" : "outline"}
            size="sm"
            onClick={handleToggleFavorite}
            disabled={pending}
            aria-pressed={isFavorite}
          >
            <Star className={isFavorite ? "fill-current" : undefined} />
            {isFavorite ? "已收藏" : "收藏"}
          </Button>
          <Link
            to="/"
            search={{ month: backMonth }}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            返回月视图
          </Link>
        </div>
      </header>
      <div className="min-w-0 rounded-xl border bg-card p-4 text-card-foreground shadow-xs">
        <FullCalendar
          plugins={[timeGridPlugin, classicThemePlugin]}
          initialView="timeGridDay"
          initialDate={formatDateValue(date)}
          locale={zhCnLocale}
          height="auto"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "timeGridDay",
          }}
        />
      </div>
    </div>
  )
}

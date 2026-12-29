import { useState } from "react"
import { Link, createFileRoute, notFound } from "@tanstack/react-router"
import { format } from "date-fns"
import { zhCN } from "date-fns/locale"
import FullCalendar, { useCalendarController } from "@fullcalendar/react"
import zhCnLocale from "@fullcalendar/react/locales/zh-cn"
import classicThemePlugin from "@fullcalendar/react/themes/classic"
import timeGridPlugin from "@fullcalendar/react/timegrid"
import { Star } from "lucide-react"
import { CalendarCard } from "@/components/calendar-card"
import { CalendarToolbar } from "@/components/calendar-toolbar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useFavorites } from "@/hooks/use-favorites"
import { useSettings } from "@/hooks/use-settings"
import {
  formatDateValue,
  formatMonthValue,
  parseDateValue,
  parseMonthValue,
} from "@/lib/date"
import { toggleFavorite, updateFavoriteNote } from "@/lib/favorites-store"
import { calendarEvents } from "@/lib/holidays"
import { getLunarLabel } from "@/lib/lunar"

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
  const controller = useCalendarController()
  const favorites = useFavorites()
  const { weekStart, showHolidays, loaded: settingsLoaded } = useSettings()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [noteDraft, setNoteDraft] = useState("")
  const date = parseDateValue(dateParam)
  if (!date) throw notFound()

  const dateKey = formatDateValue(date)
  const isFavorite = favorites.has(dateKey)
  const favoriteNote = favorites.get(dateKey) ?? ""
  const backMonth = month ?? formatMonthValue(date)
  const lunar = getLunarLabel(date)
  const formatted = format(date, "yyyy年M月d日 EEEE", { locale: zhCN })

  function openFavoriteEditor() {
    setNoteDraft(isFavorite ? favoriteNote : "")
    setError(null)
    setEditorOpen(true)
  }

  async function handleRemoveFavorite() {
    setPending(true)
    setError(null)
    try {
      await toggleFavorite(dateKey, false)
      setEditorOpen(false)
    } catch {
      setError("操作失败，请重试")
    } finally {
      setPending(false)
    }
  }

  async function handleSaveFavorite() {
    const note = noteDraft.trim()
    setPending(true)
    setError(null)
    try {
      if (isFavorite) {
        await updateFavoriteNote(dateKey, note)
      } else {
        await toggleFavorite(dateKey, true, note)
      }
      setEditorOpen(false)
    } catch {
      setError("操作失败，请重试")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="mx-auto flex h-svh w-full max-w-6xl flex-col gap-3 overflow-hidden p-3 sm:gap-4 sm:p-6">
      <header className="flex shrink-0 flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            {formatted}
          </h1>
          <p className="text-sm text-muted-foreground">{lunar.text} · 日视图</p>
          {favoriteNote && (
            <p className="text-sm text-muted-foreground">
              备注：{favoriteNote}
            </p>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <div className="relative flex items-center gap-2">
          {isFavorite ? (
            <Button
              variant="default"
              size="sm"
              onClick={openFavoriteEditor}
              disabled={pending}
              aria-pressed
            >
              <Star className="fill-current" />
              已收藏
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={openFavoriteEditor}
              disabled={pending}
              aria-pressed={false}
            >
              <Star />
              收藏
            </Button>
          )}
          <Link
            to="/"
            search={{ month: backMonth }}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            返回月视图
          </Link>
          {editorOpen && (
            <dialog
              open
              aria-label="收藏备注"
              className="absolute top-full right-0 z-20 m-0 mt-2 w-72 rounded-xl border bg-popover p-3 text-popover-foreground shadow-md"
            >
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium">
                  {isFavorite ? "编辑备注" : "收藏备注"}
                </span>
                <Textarea
                  value={noteDraft}
                  onChange={(event) => setNoteDraft(event.target.value)}
                  maxLength={200}
                  placeholder="添加备注（可选）"
                />
              </label>
              <div className="mt-3 flex items-center justify-between gap-2">
                {isFavorite ? (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleRemoveFavorite}
                    disabled={pending}
                  >
                    取消收藏
                  </Button>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditorOpen(false)}
                    disabled={pending}
                  >
                    取消
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSaveFavorite}
                    disabled={pending}
                  >
                    {isFavorite ? "保存" : "确认收藏"}
                  </Button>
                </div>
              </div>
            </dialog>
          )}
        </div>
      </header>
      <CalendarCard>
        <CalendarToolbar
          controller={controller}
          showPicker={false}
          prevLabel="前一天"
          nextLabel="后一天"
        />
        <div className="min-h-0 flex-1">
          <FullCalendar
            controller={controller}
            plugins={[timeGridPlugin, classicThemePlugin]}
            initialView="timeGridDay"
            initialDate={formatDateValue(date)}
            locale={zhCnLocale}
            firstDay={weekStart}
            height="100%"
            expandRows
            slotDuration="01:00:00"
            slotMinHeight={0}
            slotHeaderClass="calendar-slot-header"
            slotHeaderInnerClass="calendar-slot-header-inner"
            headerToolbar={false}
            events={settingsLoaded && showHolidays ? calendarEvents : []}
          />
        </div>
      </CalendarCard>
    </div>
  )
}

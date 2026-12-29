import { useEffect, useRef, useState } from "react"
import type { CalendarController } from "@fullcalendar/react"
import { getMonth, getYear, set } from "date-fns"
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

const MONTHS = Array.from({ length: 12 }, (_, index) => `${index + 1}月`)
const YEARS_PER_PAGE = 12

function toYearPageStart(year: number) {
  return Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE
}

export function CalendarToolbar({
  controller,
  showPicker = true,
  prevLabel = "上一月",
  nextLabel = "下一月",
}: {
  controller: CalendarController
  showPicker?: boolean
  prevLabel?: string
  nextLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<"month" | "year">("month")
  const [pickerYear, setPickerYear] = useState(() => getYear(new Date()))
  const [yearPageStart, setYearPageStart] = useState(() =>
    toYearPageStart(getYear(new Date()))
  )
  const pickerRef = useRef<HTMLDivElement>(null)
  const currentDate = controller.getDate()
  const currentYear = currentDate ? getYear(currentDate) : undefined
  const currentMonth = currentDate ? getMonth(currentDate) : undefined
  const title = controller.view?.title

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: MouseEvent) {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false)
    }

    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  function togglePicker() {
    if (!open) {
      const year = currentYear ?? getYear(new Date())
      setPickerYear(year)
      setYearPageStart(toYearPageStart(year))
      setMode("month")
    }
    setOpen((value) => !value)
  }

  function openYearPicker() {
    setYearPageStart(toYearPageStart(pickerYear))
    setMode("year")
  }

  function selectYear(year: number) {
    setPickerYear(year)
    setMode("month")
  }

  function selectMonth(month: number) {
    controller.gotoDate(set(new Date(), { year: pickerYear, month, date: 1 }))
    setOpen(false)
  }

  return (
    <div className="mb-3 flex shrink-0 items-center justify-between gap-2 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-3">
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={prevLabel}
          onClick={() => controller.prev()}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={nextLabel}
          onClick={() => controller.next()}
        >
          <ChevronRight />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => controller.today()}
        >
          今天
        </Button>
      </div>
      <div ref={pickerRef} className="relative min-w-0">
        {showPicker ? (
          <Button
            variant="ghost"
            size="lg"
            className="max-w-full px-2 font-heading text-lg font-bold sm:px-4 sm:text-xl"
            onClick={togglePicker}
            aria-haspopup="dialog"
            aria-expanded={open}
          >
            <span className="truncate">{title ?? "…"}</span>
            <ChevronDown
              className={
                open
                  ? "rotate-180 transition-transform"
                  : "transition-transform"
              }
            />
          </Button>
        ) : (
          <span className="block max-w-full truncate px-2 py-1.5 font-heading text-lg font-bold sm:px-4 sm:text-xl">
            {title ?? "…"}
          </span>
        )}
        {showPicker && open && (
          <dialog
            open
            aria-label="选择年月"
            className="absolute top-full right-0 z-20 m-0 mt-2 w-60 rounded-xl border bg-popover p-3 text-popover-foreground shadow-md sm:left-1/2 sm:w-64 sm:-translate-x-1/2"
          >
            <div className="mb-2 flex items-center justify-between">
              {mode === "month" ? (
                <>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="上一年"
                    onClick={() => setPickerYear((year) => year - 1)}
                  >
                    <ChevronLeft />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="选择年份"
                    onClick={openYearPicker}
                  >
                    {pickerYear}年
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="下一年"
                    onClick={() => setPickerYear((year) => year + 1)}
                  >
                    <ChevronRight />
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="上一组年份"
                    onClick={() =>
                      setYearPageStart((start) => start - YEARS_PER_PAGE)
                    }
                  >
                    <ChevronLeft />
                  </Button>
                  <span className="text-sm font-medium">
                    {yearPageStart}–{yearPageStart + YEARS_PER_PAGE - 1}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="下一组年份"
                    onClick={() =>
                      setYearPageStart((start) => start + YEARS_PER_PAGE)
                    }
                  >
                    <ChevronRight />
                  </Button>
                </>
              )}
            </div>
            {mode === "month" ? (
              <div className="grid grid-cols-4 gap-1">
                {MONTHS.map((label, index) => (
                  <Button
                    key={label}
                    variant={
                      pickerYear === currentYear && index === currentMonth
                        ? "default"
                        : "ghost"
                    }
                    size="sm"
                    onClick={() => selectMonth(index)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1">
                {Array.from(
                  { length: YEARS_PER_PAGE },
                  (_, index) => yearPageStart + index
                ).map((year) => (
                  <Button
                    key={year}
                    variant={year === pickerYear ? "default" : "ghost"}
                    size="sm"
                    onClick={() => selectYear(year)}
                  >
                    {year}年
                  </Button>
                ))}
              </div>
            )}
          </dialog>
        )}
      </div>
      <div />
    </div>
  )
}

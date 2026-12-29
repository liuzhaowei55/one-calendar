import { useEffect, useRef, useState } from "react"
import { Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { useSettings } from "@/hooks/use-settings"
import {
  updateShowHolidays,
  updateWeekStart,
  type WeekStart,
} from "@/lib/settings-store"

const WEEK_START_OPTIONS: Array<{ value: WeekStart; label: string }> = [
  { value: 0, label: "周日" },
  { value: 1, label: "周一" },
]

export function SettingsDialog() {
  const { weekStart, showHolidays } = useSettings()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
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

  async function handleSelect(value: WeekStart) {
    if (value === weekStart) {
      setOpen(false)
      return
    }
    setPending(true)
    setError(null)
    try {
      await updateWeekStart(value)
      setOpen(false)
    } catch {
      setError("保存失败，请重试")
    } finally {
      setPending(false)
    }
  }

  async function handleToggleShowHolidays(checked: boolean) {
    if (checked === showHolidays) return
    setPending(true)
    setError(null)
    try {
      await updateShowHolidays(checked)
    } catch {
      setError("保存失败，请重试")
    } finally {
      setPending(false)
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setError(null)
          setOpen((value) => !value)
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <Settings />
        设置
      </Button>
      {open && (
        <dialog
          open
          aria-label="日历设置"
          className="absolute top-full right-0 z-20 m-0 mt-2 w-64 rounded-xl border bg-popover p-3 text-popover-foreground shadow-md"
        >
          <p className="text-sm font-medium">每周起始日</p>
          <div className="mt-2 grid grid-cols-2 gap-1">
            {WEEK_START_OPTIONS.map((option) => (
              <Button
                key={option.value}
                variant={weekStart === option.value ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelect(option.value)}
                disabled={pending}
                aria-pressed={weekStart === option.value}
              >
                {option.label}
              </Button>
            ))}
          </div>
          <div className="mt-3 border-t pt-3">
            <p className="text-sm font-medium">日历事件</p>
            <div className="mt-2 flex items-center gap-2">
              <Checkbox
                id="show-holidays"
                checked={showHolidays}
                onCheckedChange={(checked) =>
                  handleToggleShowHolidays(checked === true)
                }
                disabled={pending}
              />
              <label htmlFor="show-holidays" className="cursor-pointer text-sm">
                显示节假日日历
              </label>
            </div>
          </div>
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
        </dialog>
      )}
    </div>
  )
}

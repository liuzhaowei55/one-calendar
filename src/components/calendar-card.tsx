import type { ReactNode } from "react"

import "@fullcalendar/react/skeleton.css"
import "@fullcalendar/react/themes/classic/theme.css"
import "@fullcalendar/react/themes/classic/palette.css"

export function CalendarCard({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col rounded-xl border bg-card p-3 text-card-foreground shadow-xs sm:p-4">
      {children}
    </div>
  )
}

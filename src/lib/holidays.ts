import ics2025 from "@/data/holidays/2025.ics?raw"
import ics2026 from "@/data/holidays/2026.ics?raw"
import ics2027 from "@/data/holidays/2027.ics?raw"
import { parseIcsEvents } from "@/lib/ics"

const HOLIDAY_CALENDARS = [ics2025, ics2026, ics2027]

const ICS_EVENTS = HOLIDAY_CALENDARS.flatMap((source) => parseIcsEvents(source))

export const calendarEvents = ICS_EVENTS.map((event) => {
  const isMakeupWorkday = event.title.startsWith("上班")
  return {
    ...event,
    className: isMakeupWorkday ? "is-makeup-workday" : "is-holiday",
    color: isMakeupWorkday ? "#64748b" : "#dc2626",
    contrastColor: "#ffffff",
  }
})

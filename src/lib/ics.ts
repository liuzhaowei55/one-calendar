import { convertIcsCalendar, getEventEnd } from "ts-ics"

export interface IcsEvent {
  uid: string
  title: string
  start: string
  end?: string
  allDay: boolean
  description?: string
  location?: string
}

function formatUtcDate(date: Date) {
  const year = String(date.getUTCFullYear()).padStart(4, "0")
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function parseIcsEvents(source: string): IcsEvent[] {
  const calendar = convertIcsCalendar(undefined, source)

  return (calendar.events ?? []).map((event) => {
    const allDay = event.start.type === "DATE"
    const endDate = getEventEnd(event)

    return {
      uid: event.uid,
      title: event.summary,
      start: allDay
        ? formatUtcDate(event.start.date)
        : event.start.date.toISOString(),
      end: allDay ? formatUtcDate(endDate) : endDate.toISOString(),
      allDay,
      description: event.description,
      location: event.location,
    }
  })
}

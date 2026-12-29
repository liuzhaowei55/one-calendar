import { format, isValid, parse } from "date-fns"

const DATE_PATTERN = "yyyy-MM-dd"

export function formatDateValue(date: Date) {
  return format(date, DATE_PATTERN)
}

export function parseDateValue(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null

  const date = parse(value, DATE_PATTERN, new Date())
  return isValid(date) ? date : null
}

export function formatMonthValue(date: Date) {
  return format(date, "yyyy-MM")
}

export function parseMonthValue(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return null

  const date = parse(`${value}-01`, DATE_PATTERN, new Date())
  return isValid(date) ? date : null
}

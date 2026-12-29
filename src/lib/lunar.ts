import { Solar } from "lunar-typescript"

export function getLunarLabel(date: Date) {
  const solar = Solar.fromDate(date)
  const lunar = solar.getLunar()
  const festival = lunar.getFestivals()[0] ?? solar.getFestivals()[0]
  const jieQi = lunar.getJieQi()

  if (festival) return { text: festival, highlight: true }
  if (jieQi) return { text: jieQi, highlight: true }
  if (lunar.getDay() === 1) {
    return { text: `${lunar.getMonthInChinese()}月`, highlight: false }
  }
  return { text: lunar.getDayInChinese(), highlight: false }
}

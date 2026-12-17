// Diary dates are plain calendar dates, so they are read and formatted in UTC.
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('ko-KR', { ...options, timeZone: 'UTC' }).format(new Date(date))

export const formatDay = (date: string) =>
  format(date, { month: 'long', day: 'numeric', weekday: 'long' })

export const formatWeekday = (date: string) => format(date, { weekday: 'short' })

/** "12월 7일–13일", or "11월 30일–12월 6일" when the month changes. */
export function formatRange({ from, to }: { from: string; to: string }) {
  const first = format(from, { month: 'long', day: 'numeric' })
  if (from === to) return first
  const isSameMonth = from.slice(0, 7) === to.slice(0, 7)
  return `${first}–${format(to, { month: isSameMonth ? undefined : 'long', day: 'numeric' })}`
}

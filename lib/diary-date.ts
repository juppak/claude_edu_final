// A diary day runs from 04:00 to 04:00 in Korea, so late-night entries belong
// to the day that just ended. Korea has no daylight saving time, so shifting by
// +9h and -4h and reading the UTC date is exact.
const DAY_MS = 24 * 60 * 60 * 1000
const DIARY_OFFSET_MS = (9 - 4) * 60 * 60 * 1000

export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10)

export const diaryDate = (now: Date) =>
  new Date(now.getTime() + DIARY_OFFSET_MS).toISOString().slice(0, 10)

/** Monday of the week that holds the given date. */
export const weekStart = (date: string) => addDays(date, -((new Date(date).getUTCDay() + 6) % 7))

export const weekEnd = (start: string) => addDays(start, 6)

export const isWeekClosed = (start: string, now: Date) => diaryDate(now) > weekEnd(start)

/** Whether a value from a URL names a real Monday. */
export const isWeekStart = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && weekStart(value) === value

/** The sign-up day and the two days before it, which a new user may also write. */
export const starterDays = (signUpDay: string) => [
  addDays(signUpDay, -2),
  addDays(signUpDay, -1),
  signUpDay,
]

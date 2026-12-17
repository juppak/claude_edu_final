import { DiaryEditor } from '@/components/diary-editor'
import { FirstDays } from '@/components/first-days'
import { LinkButton } from '@/components/link-button'
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getDiaries, getWeekRange, requireUser } from '@/lib/diaries'
import { addDays, diaryDate, weekStart } from '@/lib/diary-date'
import { formatRange } from '@/lib/format'
import { getStarterDays } from '@/lib/week-review/period'

export default async function TodayPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string | string[] }>
}) {
  const { day } = await searchParams
  const { supabase, userId } = await requireUser('/')
  const today = diaryDate(new Date())
  const lastWeek = addDays(weekStart(today), -7)
  const [diaries, range, starterDays] = await Promise.all([
    getDiaries(supabase, lastWeek),
    getWeekRange(supabase, lastWeek),
    getStarterDays(supabase, userId),
  ])
  const isSignUpDay = starterDays.at(-1) === today
  const shown = (isSignUpDay && starterDays.find((starterDay) => starterDay === day)) || today
  const saved = diaries.find((diary) => diary.entry_date === shown)?.content ?? null
  const lastWeekDays = diaries.filter((diary) => diary.entry_date <= range.to).length

  return (
    <>
      <DiaryEditor key={shown} date={shown} saved={saved} isPastDay={shown !== today} />
      {isSignUpDay ? (
        <FirstDays
          days={starterDays}
          written={new Set(diaries.map((diary) => diary.entry_date))}
          shown={shown}
        />
      ) : (
        lastWeekDays > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>지난주 돌아보기</CardTitle>
              <CardDescription>
                {formatRange(range)}, {lastWeekDays}일을 남겼어요
              </CardDescription>
              <CardAction>
                <LinkButton href={`/weeks/${lastWeek}`} variant="outline">
                  열기
                </LinkButton>
              </CardAction>
            </CardHeader>
          </Card>
        )
      )}
    </>
  )
}

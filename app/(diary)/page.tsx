
import { DiaryEditor } from '@/components/diary-editor'
import { LinkButton } from '@/components/link-button'
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getDiaries, getWeekRange, requireUser } from '@/lib/diaries'
import { addDays, diaryDate, weekStart } from '@/lib/diary-date'
import { formatRange } from '@/lib/format'

export default async function TodayPage() {
  const { supabase } = await requireUser('/')
  const today = diaryDate(new Date())
  const lastWeek = addDays(weekStart(today), -7)
  const [diaries, range] = await Promise.all([
    getDiaries(supabase, lastWeek),
    getWeekRange(supabase, lastWeek),
  ])
  const saved = diaries.find((diary) => diary.entry_date === today)?.content ?? null
  const lastWeekDays = diaries.filter((diary) => diary.entry_date <= range.to).length

  return (
    <>
      <DiaryEditor key={today} date={today} saved={saved} />
      {lastWeekDays > 0 && (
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
      )}
    </>
  )
}

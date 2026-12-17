import type { Metadata } from 'next'

import { DiaryList } from '@/components/diary-list'
import { LinkButton } from '@/components/link-button'
import { getDiaries, requireUser } from '@/lib/diaries'
import { isWeekClosed, weekEnd, weekStart } from '@/lib/diary-date'
import { formatRange } from '@/lib/format'
import { FIRST_REVIEW, getStarterDays } from '@/lib/week-review/period'

export const metadata: Metadata = { title: '지난 일기' }

export default async function PastPage() {
  const { supabase, userId } = await requireUser('/past')
  const [diaries, starterDays] = await Promise.all([
    getDiaries(supabase),
    getStarterDays(supabase, userId),
  ])
  const now = new Date()
  const hasFirstReview = starterDays.every((day) => diaries.some((diary) => diary.entry_date === day))
  const weeks = [...Map.groupBy(diaries, (diary) => weekStart(diary.entry_date))]
    // The first week starts on the day of the first diary.
    .map(([start, entries], index) => ({ start, entries, from: index === 0 ? entries[0].entry_date : start }))
    .reverse()

  return (
    <>
      <h1>지난 일기</h1>
      {weeks.length === 0 && (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
          <p>
            아직 남긴 일기가 없어요.
            <br />
            오늘 먹은 것부터 적어 볼까요?
          </p>
          <LinkButton href="/">
            첫 일기 쓰기
          </LinkButton>
        </div>
      )}
      {weeks.map(({ start, entries, from }) => (
        <section key={start} className="flex flex-col gap-3">
          <div className="flex min-h-11 items-center justify-between gap-3">
            <h2>{formatRange({ from, to: weekEnd(start) })}</h2>
            {isWeekClosed(start, now) && (
              <LinkButton href={`/weeks/${start}`} variant="outline">
                돌아보기
              </LinkButton>
            )}
          </div>
          <DiaryList diaries={entries} />
        </section>
      ))}
      {hasFirstReview && (
        <LinkButton href={`/weeks/${FIRST_REVIEW}`} variant="outline">
          첫 돌아보기 다시 보기
        </LinkButton>
      )}
    </>
  )
}

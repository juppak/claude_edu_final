import { LinkButton } from '@/components/link-button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDay } from '@/lib/format'
import { FIRST_REVIEW } from '@/lib/week-review/period'

/** On the sign-up day: which of the first three days are written, and what is next. */
export function FirstDays({
  days,
  written,
  shown,
}: {
  days: string[]
  written: Set<string>
  shown: string
}) {
  const today = days.at(-1)
  const isReady = days.every((day) => written.has(day))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isReady ? '첫 돌아보기가 준비됐어요' : '첫 그림을 바로 받아 보세요'}</CardTitle>
        <CardDescription>
          {isReady
            ? '3일의 일기를 요약과 그림으로 돌려드릴게요.'
            : '오늘만 지난 이틀의 일기도 쓸 수 있어요. 3일을 채우면 바로 요약과 그림을 볼 수 있어요.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {isReady && <LinkButton href={`/weeks/${FIRST_REVIEW}`}>첫 돌아보기 열기</LinkButton>}
        <ul className="flex flex-col divide-y">
          {days.map((day) => (
            <li key={day} className="flex min-h-14 items-center justify-between gap-3 text-base">
              {formatDay(day)}
              {day === shown ? (
                <span className="text-sm text-muted-foreground">
                  {written.has(day) ? '썼어요' : '지금 쓰는 중'}
                </span>
              ) : (
                <LinkButton href={day === today ? '/' : `/?day=${day}`} variant="outline">
                  {written.has(day) ? '보기' : '쓰기'}
                </LinkButton>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

import { Card, CardContent } from '@/components/ui/card'
import type { Diary } from '@/lib/diaries'
import { formatDay } from '@/lib/format'

export function DiaryList({ diaries }: { diaries: Diary[] }) {
  return (
    <Card>
      <CardContent className="flex flex-col divide-y">
        {diaries.map((diary) => (
          <article key={diary.entry_date} className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0">
            <p className="text-sm text-muted-foreground">{formatDay(diary.entry_date)}</p>
            <p className="text-base whitespace-pre-line">{diary.content}</p>
          </article>
        ))}
      </CardContent>
    </Card>
  )
}

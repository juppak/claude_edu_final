import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'

import { AiConsentButton } from '@/components/ai-consent'
import { DiaryList } from '@/components/diary-list'
import { LinkButton } from '@/components/link-button'
import { MakeReview } from '@/components/make-review'
import { SaveReview } from '@/components/save-review'
import { MildSupport, SevereSupport } from '@/components/support'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { WeekMeme } from '@/components/week-meme'
import { getDiaries, getWeekRange, requireUser } from '@/lib/diaries'
import { distressOfDays } from '@/lib/distress'
import { formatRange, formatWeekday } from '@/lib/format'
import type { WeekReview } from '@/lib/week-review/ai'
import { findPeriod } from '@/lib/week-review/period'
import { MIN_REVIEW_DAYS, reviewView } from '@/lib/week-review/view'

export const metadata: Metadata = { title: '돌아보기' }

export default async function WeekPage({ params }: { params: Promise<{ start: string }> }) {
  const { start } = await params
  const { supabase, userId } = await requireUser(`/weeks/${start}`)
  const found = await findPeriod(supabase, userId, start, new Date())
  if (!found) notFound()

  const [diaries, range, { data: profile }, { data: review }] = await Promise.all([
    getDiaries(supabase, found.from, found.to),
    found.isFirst ? found : getWeekRange(supabase, start),
    supabase.from('profiles').select('ai_consent_at').eq('id', userId).single().throwOnError(),
    supabase
      .from('week_reviews')
      .select('tone, title, summary, moments, has_picture, failure')
      .match({ week_start: found.from, is_first: found.isFirst })
      .maybeSingle()
      .throwOnError(),
  ])
  const dayCount = diaries.length
  // The first look back opens once its three days are written, so it has no meme.
  if (dayCount < (found.isFirst ? MIN_REVIEW_DAYS : 1)) notFound()

  const distress = distressOfDays(diaries.map((diary) => diary.content))
  const view = reviewView({ dayCount, consented: profile.ai_consent_at !== null, review, distress })
  const period = <p className="text-sm text-muted-foreground">{formatRange(range)}</p>
  const tryLater =
    review?.failure === 'quota'
      ? '오늘 만들 수 있는 양이 다 찼어요. 오전 9시 이후에 다시 만들 수 있어요.'
      : '조금 뒤에 다시 시도해 주세요.'

  const isShort = dayCount < MIN_REVIEW_DAYS
  const shortWeek =
    view === 'comfort' || distress === 'mild' ? (
      <>
        <h1>힘든 날에도 {dayCount}일을 남겼어요</h1>
        <p>쉽지 않은 날이었을 텐데, 짧게라도 적어 두었네요.</p>
        <MildSupport />
      </>
    ) : (
      <>
        <WeekMeme start={start} dayCount={dayCount} />
        <h1>{dayCount}일을 남겼어요</h1>
        <p>이번 주에 3일만 남겨 보세요. 한 주를 그림으로 돌려드릴게요.</p>
      </>
    )

  return (
    <>
      {isShort && (view === 'make' || view === 'comfort' || view === 'meme') && (
        <>
          {period}
          {view === 'make' ? (
            <MakeReview start={start} isAutomatic>
              {shortWeek}
            </MakeReview>
          ) : (
            shortWeek
          )}
        </>
      )}

      {view === 'crisis' && (
        <>
          {period}
          <h1>많이 힘들었군요</h1>
          <SevereSupport />
        </>
      )}

      {view === 'consent' && (
        <>
          {period}
          <h1>{dayCount}일을 남긴 한 주</h1>
          <Card>
            <CardHeader>
              <CardTitle>요약과 그림으로도 볼까요?</CardTitle>
              <CardDescription>
                일기 내용을 AI 서비스(Cloudflare)로 보내 만들고, 힘든 주에는 알맞은 도움을 고르는 데도 써요. 보낸 내용은 AI 학습에 쓰이지 않아요.
                설정에서 언제든 끌 수 있어요.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <AiConsentButton />
            </CardContent>
          </Card>
          {distress === 'mild' && <MildSupport />}
        </>
      )}

      {!isShort && (view === 'make' || view === 'failed') && (
        <>
          {period}
          <MakeReview key={view} start={start} isAutomatic={view === 'make'} buttonLabel="다시 시도하기">
            <h1>지금은 만들지 못했어요</h1>
            <p>일기는 그대로 있어요. {tryLater}</p>
          </MakeReview>
        </>
      )}

      {view === 'result' && (
        <Image
          src={`/weeks/${start}/picture`}
          alt="이번 돌아보기를 담은 고양이 그림"
          width={1024}
          height={1024}
          priority
          // The optimizer would fetch it without the user's session.
          unoptimized
          className="w-full rounded-3xl"
        />
      )}

      {view === 'text-only' &&
        (profile.ai_consent_at ? (
          <Card>
            <CardContent>
              <MakeReview start={start} buttonLabel="그림 다시 만들기">
                <h2>그림은 아직 완성하지 못했어요</h2>
                <p className="text-sm text-muted-foreground">요약은 먼저 읽을 수 있어요. {tryLater}</p>
              </MakeReview>
            </CardContent>
          </Card>
        ) : (
          <p className="text-sm text-muted-foreground">
            그림은 아직 없어요. 설정에서 주간 요약과 그림 받기를 켜면 만들 수 있어요.
          </p>
        ))}

      {(view === 'result' || view === 'text-only') && review && (
        <>
          <div className="flex flex-col gap-3">
            {period}
            <h1>{review.title}</h1>
            <p>{review.summary}</p>
          </div>
          {review.tone === 'tired' && <MildSupport />}
          <Card>
            <CardHeader>
              <CardTitle>다시 보는 순간</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3 text-base">
                {(review.moments as WeekReview['moments']).map((moment, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="text-muted-foreground">{formatWeekday(moment.date)}</span>
                    {moment.text}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          {view === 'result' && (
            <SaveReview
              picture={`/weeks/${start}/picture`}
              period={formatRange(range)}
              title={review.title ?? ''}
              summary={review.summary ?? ''}
              fileName={`하루-세-줄-${range.from}.jpg`}
            />
          )}
        </>
      )}

      <LinkButton href="/" variant="outline">
        오늘 일기 쓰러 가기
      </LinkButton>
      {(view === 'consent' || view === 'failed') && <DiaryList diaries={diaries} />}
    </>
  )
}

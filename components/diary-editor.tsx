'use client'

import { useState, useTransition } from 'react'

import { saveDiary } from '@/app/(diary)/actions'
import { MildSupport, SevereSupport } from '@/components/support'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { distressOf } from '@/lib/distress'
import { formatDay } from '@/lib/format'

const QUESTIONS = [
  '오늘 뭐 먹었어요?',
  '오늘 누구와 이야기했나요?',
  '오늘 5분이라도 한 일이 있다면요?',
  '지금 침대에 눕기 전, 마지막으로 한 일은요?',
  '오늘 조금 귀찮았던 일은 뭐였나요?',
]

export function DiaryEditor({
  date,
  saved,
  isPastDay = false,
}: {
  date: string
  saved: string | null
  isPastDay?: boolean
}) {
  const [isEditing, setIsEditing] = useState(saved === null)
  const [text, setText] = useState(saved ?? '')
  const [question, setQuestion] = useState<number>()
  const [error, setError] = useState<string>()
  const [isSaving, startSaving] = useTransition()

  const save = () =>
    startSaving(async () => {
      const result = await saveDiary(text, {
        // A new diary for today belongs to the day it is saved on, not opened on.
        date: isPastDay || saved !== null ? date : undefined,
        isEditing: saved !== null,
      }).catch(() => ({
        error: '연결이 불안정해요. 쓰던 내용은 그대로 있으니 다시 눌러 주세요.',
      }))
      setError(result.error)
      if (!result.error) setIsEditing(false)
    })

  const distress = isEditing ? null : distressOf(text)

  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">{formatDay(date)}</p>
        <h1>{isEditing ? `${isPastDay ? '이날' : '오늘'} 하루는 어땠나요?` : isPastDay ? '이날도 남겼어요.' : distress === 'severe' ? '오늘도 남겼어요.' : '오늘도 남겼어요. 잘 자요.'}</h1>
      </div>
      {isEditing ? (
        <div className="flex flex-col gap-3">
          {question !== undefined && (
            <p role="status" className="rounded-2xl bg-secondary px-4 py-3 font-medium">
              {isPastDay ? QUESTIONS[question].replace(/^(오늘|지금)/, '그날') : QUESTIONS[question]}
            </p>
          )}
          <Textarea
            aria-label={isPastDay ? `${formatDay(date)} 일기` : '오늘 일기'}
            placeholder="3–5줄이면 충분해요. 한 줄도 괜찮아요."
            className="min-h-44 p-4"
            maxLength={2000}
            readOnly={isSaving}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button
            variant="outline"
            size="touch"
            onClick={() => setQuestion(question === undefined ? 0 : (question + 1) % QUESTIONS.length)}
          >
            {question === undefined ? '쓸 말이 없어요' : '다른 질문 보기'}
          </Button>
          <Button size="touch" disabled={!text.trim() || isSaving} onClick={save}>
            {isSaving ? '저장하는 중…' : '저장하기'}
          </Button>
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-start gap-3">
            <p className="text-base whitespace-pre-line">{text}</p>
            <Button variant="outline" size="touch" onClick={() => setIsEditing(true)}>
              고치기
            </Button>
          </CardContent>
        </Card>
      )}
      {distress === 'severe' && <SevereSupport />}
      {distress === 'mild' && <MildSupport />}
    </>
  )
}

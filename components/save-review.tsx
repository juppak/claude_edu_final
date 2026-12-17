'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { drawReviewCard, type ReviewCard } from '@/lib/week-review/card'

/** Saves the picture and the summary to the device as one image. */
export function SaveReview({ fileName, ...card }: ReviewCard & { fileName: string }) {
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle')

  const save = async () => {
    setState('saving')
    try {
      const url = URL.createObjectURL(await drawReviewCard(card))
      const link = document.createElement('a')
      link.href = url
      link.download = fileName
      link.click()
      // Some browsers read the file only after the click has returned.
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
      setState('idle')
    } catch {
      setState('failed')
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button size="touch" variant="outline" onClick={save} disabled={state === 'saving'}>
        {state === 'saving' ? '저장하는 중…' : '이미지로 저장하기'}
      </Button>
      {state === 'failed' && (
        <p role="alert" className="text-sm text-destructive">
          이미지를 저장하지 못했어요. 조금 뒤에 다시 눌러 주세요.
        </p>
      )}
    </div>
  )
}

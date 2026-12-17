'use client'

import { useOptimistic, useState, useTransition } from 'react'

import { setAiConsent } from '@/app/(diary)/actions'
import { Button } from '@/components/ui/button'
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'

function useAiConsent(consented: boolean) {
  const [value, setValue] = useOptimistic(consented)
  const [error, setError] = useState<string>()
  const [isPending, startTransition] = useTransition()
  const change = (agreed: boolean) =>
    startTransition(async () => {
      setValue(agreed)
      const result = await setAiConsent(agreed).catch(() => ({
        error: '연결이 불안정해요. 잠시 뒤 다시 시도해 주세요.',
      }))
      setError(result.error)
    })
  return { value, error, isPending, change }
}

export function AiConsentSwitch({ consented }: { consented: boolean }) {
  const { value, error, isPending, change } = useAiConsent(consented)

  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor="ai-consent">주간 요약과 그림 받기</FieldLabel>
        <FieldDescription>
          매주 일기 내용을 AI 서비스(Cloudflare)로 보내요. 힘든 주에는 알맞은 도움을 고르는 데도 써요. 보낸 내용은 AI 학습에 쓰이지 않아요. 꺼도 이미 만든
          요약과 그림은 남아 있어요.
        </FieldDescription>
        {error && <FieldError>{error}</FieldError>}
      </FieldContent>
      <Switch
        id="ai-consent"
        checked={value}
        disabled={isPending}
        onCheckedChange={(checked) => change(checked)}
      />
    </Field>
  )
}

export function AiConsentButton() {
  const { error, isPending, change } = useAiConsent(false)

  return (
    <>
      {error && <FieldError>{error}</FieldError>}
      <Button size="touch" disabled={isPending} onClick={() => change(true)}>
        동의하고 만들기
      </Button>
    </>
  )
}
